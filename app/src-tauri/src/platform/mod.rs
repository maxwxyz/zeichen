// What depends on the operating system: finding the text cursor of the active app,
// returning to that app and sending the paste shortcut.
#[cfg(target_os = "macos")]
mod macos;
#[cfg(target_os = "macos")]
pub use macos::{capture, clipboard_version, open_permission_settings, request_permissions, restore, target_in_front, trusted};

#[cfg(windows)]
mod windows;
#[cfg(windows)]
pub use windows::{capture, clipboard_version, light_taskbar, request_permissions, restore, round_corners, target_in_front, text_scale};

// Linux: the window opens at the mouse pointer and the character is copied.
// Wayland does not reveal the text cursor or let apps type into others, and on
// X11 the focused widget cannot be told apart reliably from a terminal.
#[cfg(target_os = "linux")]
pub fn capture() -> Target {
    Target::default()
}
#[cfg(target_os = "linux")]
pub fn restore(_app: &tauri::AppHandle, _target: &Target) {}
#[cfg(target_os = "linux")]
pub fn request_permissions() {}
#[cfg(target_os = "linux")]
pub fn target_in_front(_target: &Target) -> Option<bool> {
    None
}
#[cfg(target_os = "linux")]
pub fn clipboard_version() -> Option<u64> {
    None
}

/// The text size set in the system, as a factor. Linux: GNOME's text scaling factor.
/// macOS has none to read; the page follows the system font size there.
#[cfg(target_os = "linux")]
pub fn text_scale() -> Option<f64> {
    let out = std::process::Command::new("gsettings").args(["get", "org.gnome.desktop.interface", "text-scaling-factor"]).output().ok()?;
    let value: f64 = String::from_utf8_lossy(&out.stdout).trim().parse().ok()?;
    (0.5..=3.0).contains(&value).then_some(value)
}
#[cfg(target_os = "macos")]
pub fn text_scale() -> Option<f64> {
    None
}

/// macOS and Linux round the transparent window in CSS (tauri.<os>.conf.json).
#[cfg(not(windows))]
pub fn round_corners(_window: &tauri::WebviewWindow) {}

/// Only macOS asks for a permission to read other apps and send keys.
#[cfg(not(target_os = "macos"))]
pub fn trusted() -> bool {
    true
}
#[cfg(not(target_os = "macos"))]
pub fn open_permission_settings() {}

/// Whether the taskbar is light; only Windows reports it (see windows.rs).
#[cfg(not(windows))]
pub fn light_taskbar() -> Option<bool> {
    None
}

/// A point on screen to open the window at: the text cursor (with its height) or
/// the mouse pointer. `logical` tells whether it is in logical or physical pixels.
#[derive(Clone, Copy)]
pub struct Anchor {
    pub x: f64,
    pub y: f64,
    pub height: f64,
    pub logical: bool,
}

/// The state when the shortcut was pressed.
#[derive(Default)]
pub struct Target {
    /// A text field had the focus: insert instead of copying.
    pub editable: bool,
    /// The text field was recognised. Otherwise the app inserts and also copies.
    pub certain: bool,
    pub anchor: Option<Anchor>,
    /// Text selected in that app (macOS); the window starts with it as the query.
    pub selection: String,
    /// What had the focus: the window (Windows) or the app's process (macOS).
    /// Text is only typed while it is in front again.
    #[allow(dead_code)]
    pub window: isize,
}

/// Types text into the app that has the focus, without the clipboard. Main thread.
pub fn type_text(text: &str) -> bool {
    use enigo::{Enigo, Keyboard, Settings};
    Enigo::new(&Settings::default()).is_ok_and(|mut enigo| enigo.text(text).is_ok())
}

/// Sends ⌘V or Ctrl+V to the app that has the focus. Main thread.
pub fn paste() -> bool {
    use enigo::{Direction, Enigo, Key, Keyboard, Settings};
    let Ok(mut enigo) = Enigo::new(&Settings::default()) else { return false };
    let modifier = if cfg!(target_os = "macos") { Key::Meta } else { Key::Control };
    let down = enigo.key(modifier, Direction::Press).is_ok();
    let v = down && enigo.key(Key::Unicode('v'), Direction::Click).is_ok();
    let _ = enigo.key(modifier, Direction::Release);
    v
}
