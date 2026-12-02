use parking_lot::Mutex;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::atomic::{AtomicU64, Ordering};

static SAVE_COUNTER: AtomicU64 = AtomicU64::new(0);

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct DailyStats {
    pub date: String,
    pub total_scroll_distance_px: f64,
    pub total_notches: u64,
    pub active_time_ms: u64,
    pub app_distances: HashMap<String, f64>,
    pub profile_switches: u32,
    pub peak_velocity: f64,
}

pub struct StatsCollector {
    today: Mutex<DailyStats>,
    save_path: PathBuf,
}

impl StatsCollector {
    pub fn new(save_path: PathBuf) -> Self {
        let today_str = chrono::Local::now().format("%Y-%m-%d").to_string();
        let stats = if save_path.exists() {
            std::fs::read_to_string(&save_path)
                .ok()
                .and_then(|json| serde_json::from_str::<DailyStats>(&json).ok())
                .filter(|loaded| loaded.date == today_str)
                .unwrap_or_else(|| DailyStats {
                    date: today_str.clone(),
                    ..Default::default()
                })
        } else {
            DailyStats {
                date: today_str,
                ..Default::default()
            }
        };
        Self {
            today: Mutex::new(stats),
            save_path,
        }
    }

    pub fn record_distance(&self, px: f64, process_name: &str) {
        let mut s = self.today.lock();
        s.total_scroll_distance_px += px.abs();
        *s.app_distances.entry(process_name.to_string()).or_default() += px.abs();
    }

    pub fn record_active_time(&self, dt_ms: u64) {
        self.today.lock().active_time_ms += dt_ms;
    }

    pub fn record_notch(&self) {
        self.today.lock().total_notches += 1;
    }

    pub fn record_profile_switch(&self) {
        self.today.lock().profile_switches += 1;
    }

    pub fn record_velocity(&self, velocity: f64) {
        let mut s = self.today.lock();
        if velocity > s.peak_velocity {
            s.peak_velocity = velocity;
        }
    }

    pub fn snapshot(&self) -> DailyStats {
        self.today.lock().clone()
    }

    /// Called periodically. Checks date rollover, saves to disk.
    /// Clones data under lock, releases lock before I/O to avoid
    /// blocking the engine thread on disk stalls.
    pub fn periodic_save(&self) {
        let today_str = chrono::Local::now().format("%Y-%m-%d").to_string();
        let snapshot = {
            let mut s = self.today.lock();
            if s.date != today_str {
                *s = DailyStats {
                    date: today_str,
                    ..Default::default()
                };
            }
            s.clone()
        };
        if let Ok(json) = serde_json::to_string_pretty(&snapshot) {
            let seq = SAVE_COUNTER.fetch_add(1, Ordering::Relaxed);
            let tmp = self
                .save_path
                .with_extension(format!("tmp.{}.{seq}", std::process::id()));
            if std::fs::write(&tmp, &json).is_ok() {
                if std::fs::rename(&tmp, &self.save_path).is_err() {
                    let _ = std::fs::remove_file(&tmp);
                }
            } else {
                let _ = std::fs::remove_file(&tmp);
            }
        }
    }
}
