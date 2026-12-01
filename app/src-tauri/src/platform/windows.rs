// Windows: the GUI thread of the foreground window reports its caret, which
// classic text fields (Win32, Office, most editors) maintain. Browsers and some
// Electron apps often do not; then the window opens at the mouse pointer and
// the character is copied.
use windows_sys::Win32::Foundation::{HWND, POINT};
use windows_sys::Win32::Graphics::Gdi::ClientToScreen;
use windows_sys::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetGUIThreadInfo, GetWindowThreadProcessId, SetForegroundWindow, GUITHREADINFO};

use super::{Anchor, Target};

pub fn capture() -> Target {
    unsafe {
        let foreground = GetForegroundWindow();
        let mut target = Target { window: foreground as isize, ..Target::default() };
        if foreground.is_null() {
            return target;
        }
        let thread = GetWindowThreadProcessId(foreground, std::ptr::null_mut());
        let mut info = GUITHREADINFO { cbSize: std::mem::size_of::<GUITHREADINFO>() as u32, ..Default::default() };
        if GetGUIThreadInfo(thread, &mut info) == 0 || info.hwndCaret.is_null() {
            return target;
        }
        let mut corner = POINT { x: info.rcCaret.left, y: info.rcCaret.top };
        ClientToScreen(info.hwndCaret, &mut corner);
        target.editable = true;
        target.certain = true;
        target.anchor = Some(Anchor {
            x: corner.x as f64,
            y: corner.y as f64,
            height: (info.rcCaret.bottom - info.rcCaret.top) as f64,
            logical: false,
        });
        target
    }
}

/// Whether the window that was in front at the shortcut is in front again.
pub fn target_in_front(target: &Target) -> Option<bool> {
    (target.window != 0).then(|| unsafe { GetForegroundWindow() } as isize == target.window)
}

/// Grows with every change of the clipboard.
pub fn clipboard_version() -> Option<u64> {
    Some(u64::from(unsafe { windows_sys::Win32::System::DataExchange::GetClipboardSequenceNumber() }))
}

/// Gives the focus back to the window that was in front. Whether that worked is
/// checked before any key goes out (target_in_front).
pub fn restore(_app: &tauri::AppHandle, target: &Target) {
    if target.window != 0 {
        unsafe { SetForegroundWindow(target.window as HWND) };
    }
}

pub fn request_permissions() {}

/// Windows 11 rounds the borderless window itself, with the system's radius and shadow.
pub fn round_corners(window: &tauri::WebviewWindow) {
    use windows_sys::Win32::Graphics::Dwm::{DwmSetWindowAttribute, DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND};
    if let Ok(hwnd) = window.hwnd() {
        let preference = DWMWCP_ROUND;
        unsafe {
            DwmSetWindowAttribute(hwnd.0 as HWND, DWMWA_WINDOW_CORNER_PREFERENCE as u32, &preference as *const _ as *const _, std::mem::size_of_val(&preference) as u32);
        }
    }
}

/// Windows keeps "light taskbar" as SystemUsesLightTheme = 1 in the user's settings.
/// Settings → Accessibility → Text size (100 to 225 percent).
pub fn text_scale() -> Option<f64> {
    use windows_sys::Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_DWORD};
    let wide = |s: &str| s.encode_utf16().chain(Some(0)).collect::<Vec<u16>>();
    let key = wide("Software\\Microsoft\\Accessibility");
    let name = wide("TextScaleFactor");
    let mut value: u32 = 0;
    let mut size = std::mem::size_of::<u32>() as u32;
    let status = unsafe {
        RegGetValueW(HKEY_CURRENT_USER, key.as_ptr(), name.as_ptr(), RRF_RT_REG_DWORD, std::ptr::null_mut(), &mut value as *mut u32 as *mut _, &mut size)
    };
    (status == 0 && (100..=225).contains(&value)).then(|| f64::from(value) / 100.0)
}

pub fn light_taskbar() -> Option<bool> {
    use windows_sys::Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_DWORD};
    let wide = |s: &str| s.encode_utf16().chain(Some(0)).collect::<Vec<u16>>();
    let key = wide("Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize");
    let name = wide("SystemUsesLightTheme");
    let mut value: u32 = 0;
    let mut size = std::mem::size_of::<u32>() as u32;
    let status = unsafe {
        RegGetValueW(HKEY_CURRENT_USER, key.as_ptr(), name.as_ptr(), RRF_RT_REG_DWORD, std::ptr::null_mut(), &mut value as *mut u32 as *mut _, &mut size)
    };
    (status == 0).then_some(value == 1)
}
