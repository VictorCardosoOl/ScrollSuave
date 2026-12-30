//! HKCU\Software\Microsoft\Windows\CurrentVersion\Run autostart.
//!
//! Stores the absolute path of the current executable under "SmoothScroll",
//! quoted so paths containing spaces work.

#![cfg(windows)]

use crate::traits::Autostart;
use crate::types::{PlatformError, Result};
use std::path::PathBuf;
use windows_sys::core::PCWSTR;
use windows_sys::Win32::Foundation::{ERROR_FILE_NOT_FOUND, ERROR_SUCCESS};
use windows_sys::Win32::System::Registry::{
    RegCloseKey, RegCreateKeyW, RegDeleteValueW, RegOpenKeyExW, RegQueryValueExW, RegSetValueExW,
    HKEY, HKEY_CURRENT_USER, KEY_READ, KEY_SET_VALUE, REG_BINARY, REG_SZ,
};

const APP_NAME: &str = "SmoothScroll";
const RUN_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
const STARTUP_APPROVED_RUN_KEY: &str =
    r"Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run";
const STARTUP_APPROVED_ENABLED: [u8; 12] = [0x02, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

pub struct WindowsAutostart;

impl Autostart for WindowsAutostart {
    fn is_enabled(&self) -> bool {
        let subkey = wide(RUN_KEY);
        let mut handle: HKEY = std::ptr::null_mut();
        let r = unsafe {
            RegOpenKeyExW(
                HKEY_CURRENT_USER,
                subkey.as_ptr() as PCWSTR,
                0,
                KEY_READ,
                &mut handle,
            )
        };
        if r != ERROR_SUCCESS {
            return false;
        }
        let value_name = wide(APP_NAME);
        let mut size: u32 = 0;
        let exists = unsafe {
            RegQueryValueExW(
                handle,
                value_name.as_ptr() as PCWSTR,
                std::ptr::null_mut(),
                std::ptr::null_mut(),
                std::ptr::null_mut(),
                &mut size,
            ) == ERROR_SUCCESS
        };
        unsafe { RegCloseKey(handle) };
        exists && is_startup_approved()
    }

    fn set(&self, enabled: bool) -> Result<()> {
        let subkey = wide(RUN_KEY);
        let mut handle: HKEY = std::ptr::null_mut();
        let r = unsafe { RegCreateKeyW(HKEY_CURRENT_USER, subkey.as_ptr() as PCWSTR, &mut handle) };
        if r != ERROR_SUCCESS {
            return Err(PlatformError::Os(format!("RegCreateKeyW failed: {r}")));
        }

        let value_name = wide(APP_NAME);
        let result = if enabled {
            let exe = current_exe_path()?;
            let quoted = format!("\"{}\"", exe.display());
            let value = wide(&quoted);
            let bytes = value.len().checked_mul(2).unwrap_or(0) as u32;
            let r = unsafe {
                RegSetValueExW(
                    handle,
                    value_name.as_ptr() as PCWSTR,
                    0,
                    REG_SZ,
                    value.as_ptr() as *const u8,
                    bytes,
                )
            };
            if r != ERROR_SUCCESS {
                Err(PlatformError::Os(format!("RegSetValueExW failed: {r}")))
            } else {
                Ok(())
            }
        } else {
            let r = unsafe { RegDeleteValueW(handle, value_name.as_ptr() as PCWSTR) };
            if r != ERROR_SUCCESS && r != ERROR_FILE_NOT_FOUND {
                Err(PlatformError::Os(format!("RegDeleteValueW failed: {r}")))
            } else {
                Ok(())
            }
        };
        unsafe { RegCloseKey(handle) };
        result?;
        set_startup_approved(enabled)?;
        Ok(())
    }
}

fn is_startup_approved_bytes(data: &[u8]) -> bool {
    data.first().is_none_or(|&b| (b & 0x01) == 0)
}

fn is_startup_approved() -> bool {
    let subkey = wide(STARTUP_APPROVED_RUN_KEY);
    let mut handle: HKEY = std::ptr::null_mut();
    let r = unsafe {
        RegOpenKeyExW(
            HKEY_CURRENT_USER,
            subkey.as_ptr() as PCWSTR,
            0,
            KEY_READ,
            &mut handle,
        )
    };
    if r != ERROR_SUCCESS {
        return true;
    }
    let value_name = wide(APP_NAME);
    let mut buf = [0u8; 32];
    let mut size = buf.len() as u32;
    let mut value_type: u32 = 0;
    let r = unsafe {
        RegQueryValueExW(
            handle,
            value_name.as_ptr() as PCWSTR,
            std::ptr::null_mut(),
            &mut value_type,
            buf.as_mut_ptr(),
            &mut size,
        )
    };
    unsafe { RegCloseKey(handle) };
    if r != ERROR_SUCCESS {
        return true;
    }
    if value_type == REG_BINARY {
        return is_startup_approved_bytes(&buf[..(size as usize).min(buf.len())]);
    }
    true
}

fn set_startup_approved(enabled: bool) -> Result<()> {
    let subkey = wide(STARTUP_APPROVED_RUN_KEY);
    let value_name = wide(APP_NAME);
    let mut handle: HKEY = std::ptr::null_mut();

    if enabled {
        let r = unsafe { RegCreateKeyW(HKEY_CURRENT_USER, subkey.as_ptr() as PCWSTR, &mut handle) };
        if r != ERROR_SUCCESS {
            return Err(PlatformError::Os(format!(
                "RegCreateKeyW StartupApproved failed: {r}"
            )));
        }
        let r = unsafe {
            RegSetValueExW(
                handle,
                value_name.as_ptr() as PCWSTR,
                0,
                REG_BINARY,
                STARTUP_APPROVED_ENABLED.as_ptr(),
                STARTUP_APPROVED_ENABLED.len() as u32,
            )
        };
        unsafe { RegCloseKey(handle) };
        if r != ERROR_SUCCESS {
            return Err(PlatformError::Os(format!(
                "RegSetValueExW StartupApproved failed: {r}"
            )));
        }
    } else {
        let r = unsafe {
            RegOpenKeyExW(
                HKEY_CURRENT_USER,
                subkey.as_ptr() as PCWSTR,
                0,
                KEY_SET_VALUE,
                &mut handle,
            )
        };
        if r == ERROR_FILE_NOT_FOUND {
            return Ok(());
        }
        if r != ERROR_SUCCESS {
            return Err(PlatformError::Os(format!(
                "RegOpenKeyExW StartupApproved failed: {r}"
            )));
        }
        let r = unsafe { RegDeleteValueW(handle, value_name.as_ptr() as PCWSTR) };
        unsafe { RegCloseKey(handle) };
        if r != ERROR_SUCCESS && r != ERROR_FILE_NOT_FOUND {
            return Err(PlatformError::Os(format!(
                "RegDeleteValueW StartupApproved failed: {r}"
            )));
        }
    }

    Ok(())
}

fn current_exe_path() -> Result<PathBuf> {
    std::env::current_exe().map_err(|e| PlatformError::Os(format!("current_exe: {e}")))
}

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn startup_approved_enabled_values() {
        assert!(is_startup_approved_bytes(&STARTUP_APPROVED_ENABLED));
        assert!(is_startup_approved_bytes(&[
            0x06, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
        ]));
        assert!(is_startup_approved_bytes(&[]));
    }

    #[test]
    fn startup_approved_disabled_values() {
        assert!(!is_startup_approved_bytes(&[
            0x03, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
        ]));
        assert!(!is_startup_approved_bytes(&[
            0x07, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
        ]));
        assert!(!is_startup_approved_bytes(&[
            0x01, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
        ]));
    }
}
