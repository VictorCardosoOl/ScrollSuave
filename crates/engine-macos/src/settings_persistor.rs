use smoothscroll_core::settings::AppSettings;
use std::sync::mpsc;
use std::time::{Duration, Instant};

const DEBOUNCE_MS: u64 = 300;

pub struct SettingsPersistor {
    tx: mpsc::Sender<AppSettings>,
    _handle: std::thread::JoinHandle<()>,
}

impl SettingsPersistor {
    pub fn spawn() -> Self {
        let (tx, rx) = mpsc::channel();
        let handle = std::thread::spawn(move || {
            let debounce = Duration::from_millis(DEBOUNCE_MS);
            while let Ok(first) = rx.recv() {
                let mut latest = first;
                let deadline = Instant::now() + debounce;
                loop {
                    let now = Instant::now();
                    if now >= deadline {
                        break;
                    }
                    match rx.recv_timeout(deadline - now) {
                        Ok(newer) => latest = newer,
                        Err(mpsc::RecvTimeoutError::Timeout) => break,
                        Err(mpsc::RecvTimeoutError::Disconnected) => break,
                    }
                }
                if let Err(e) = smoothscroll_core::settings::save(&latest) {
                    tracing::warn!(error = %e, "failed to save settings");
                }
            }
        });
        Self {
            tx,
            _handle: handle,
        }
    }

    pub fn submit(&self, settings: AppSettings) {
        let _ = self.tx.send(settings);
    }
}
