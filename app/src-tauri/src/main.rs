// Zeichen as a desktop app: runs in the menu bar (macOS) or the tray (Windows,
// Linux). The shortcut ⌃⌥Z / Ctrl+Alt+Z opens a small search window at the text
// cursor of the active app, or at the mouse pointer. Click or Enter inserts the
// character into the text field that was active; without one it is copied.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod platform;

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::thread::sleep;
use std::time::Duration;

use tauri::menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::tray::{TrayIconBuilder, TrayIconEvent};
use tauri::image::Image;
use tauri::{AppHandle, Emitter, LogicalPosition, Manager, PhysicalPosition, Theme, WebviewWindow, WindowEvent, Wry};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

/// The shortcuts to choose from: id, key on macOS, key on Windows/Linux, label.
/// macOS registers a key by its position on a US keyboard, Windows and Linux by
/// what it types, so the labelled Z of a German keyboard is KeyY on the Mac.
/// ⌃⌥ + Space also switches the input source on a Mac with several of them.
const SHORTCUTS: [(&str, &str, &str, &str); 4] = [
    ("z", "KeyY", "KeyZ", "Z"),
    ("g", "KeyG", "KeyG", "G"),
    ("period", "Period", "Period", "Punkt"),
    ("space", "Space", "Space", "Leertaste"),
];
const MODIFIER_LABEL: &str = if cfg!(target_os = "macos") { "⌃⌥" } else { "Strg+Alt+" };

/// Libraries and data in the app: name, licence, page. Platform crates only where built.
const LIBRARIES: &[(&str, &str, &str)] = &[
    ("Tauri", "MIT oder Apache 2.0", "https://tauri.app"),
    ("Tauri Global Shortcut", "MIT oder Apache 2.0", "https://v2.tauri.app/plugin/global-shortcut/"),
    ("Tauri Autostart", "MIT oder Apache 2.0", "https://v2.tauri.app/plugin/autostart/"),
    ("arboard", "MIT oder Apache 2.0", "https://crates.io/crates/arboard"),
    ("enigo", "MIT", "https://crates.io/crates/enigo"),
    #[cfg(target_os = "macos")]
    ("core-foundation", "MIT oder Apache 2.0", "https://crates.io/crates/core-foundation"),
    #[cfg(windows)]
    ("windows-sys", "MIT oder Apache 2.0", "https://crates.io/crates/windows-sys"),
    ("Inter (Schrift)", "SIL Open Font License 1.1", "https://rsms.me/inter/"),
    ("Emojibase (Emoji-Daten)", "MIT", "https://emojibase.dev"),
    ("Unicode und CLDR (Zeichendaten)", "Unicode License v3", "https://www.unicode.org/license.txt"),
];

/// Tray icon: the coloured app icon, or an outline that follows light and dark.
const ICON_COLOR: &[u8] = include_bytes!("../icons/tray/color.png");
const ICON_OUTLINE_DARK: &[u8] = include_bytes!("../icons/tray/outline-dark.png");
const ICON_OUTLINE_LIGHT: &[u8] = include_bytes!("../icons/tray/outline-light.png");
const ICON_STYLES: [(&str, &str); 2] = [("outline", "Kontur"), ("color", "Farbig")];

/// Shows the tray icon in the given style. macOS tints a template image itself;
/// Windows and Linux get a dark outline on a light bar and a light one on a dark bar.
fn apply_icon(app: &AppHandle, style: &str) {
    let Some(tray) = app.tray_by_id("main") else { return };
    let outline = style != "color";
    let bytes = if !outline {
        ICON_COLOR
    } else if cfg!(target_os = "macos") || light_bar(app) {
        ICON_OUTLINE_DARK
    } else {
        ICON_OUTLINE_LIGHT
    };
    if let Ok(image) = Image::from_bytes(bytes) {
        let _ = if outline && cfg!(target_os = "macos") { tray.set_icon_templated(Some(image)) } else { tray.set_icon(Some(image)) };
    }
}

/// Whether the taskbar or panel is light: Windows says so in its settings, on
/// Linux the light or dark style of the desktop stands in for it.
fn light_bar(app: &AppHandle) -> bool {
    platform::light_taskbar().unwrap_or_else(|| window(app).theme().map_or(true, |t| t == Theme::Light))
}

fn read_setting(app: &AppHandle, name: &str) -> Option<String> {
    let file = app.path().app_config_dir().ok()?.join(name);
    std::fs::read_to_string(file).ok().map(|s| s.trim().to_string())
}

fn write_setting(app: &AppHandle, name: &str, value: &str) {
    if let Ok(dir) = app.path().app_config_dir() {
        let _ = std::fs::create_dir_all(&dir);
        let _ = std::fs::write(dir.join(name), value);
    }
}

/// Opens a page in the default browser.
fn open_url(url: &str) {
    #[cfg(target_os = "macos")]
    let _ = std::process::Command::new("open").arg(url).spawn();
    #[cfg(windows)]
    let _ = std::process::Command::new("cmd").args(["/C", "start", "", url]).spawn();
    #[cfg(target_os = "linux")]
    let _ = std::process::Command::new("xdg-open").arg(url).spawn();
}

const GAP: f64 = 6.0;

/// Where the shortcut was pressed: the app to return to and whether it had a text field.
#[derive(Default)]
struct Target(Mutex<platform::Target>);
/// Kept for the whole run: on Linux the clipboard only lives as long as its owner.
struct Clipboard(Mutex<Option<arboard::Clipboard>>);
/// Menu entries that change with the settings.
struct Items {
    open: MenuItem<Wry>,
    shortcuts: Vec<CheckMenuItem<Wry>>,
    custom: CheckMenuItem<Wry>,
    icon_styles: Vec<CheckMenuItem<Wry>>,
    autostart: CheckMenuItem<Wry>,
}
/// Set while the page shows a file dialog: losing the focus to it must not hide the window.
#[derive(Default)]
struct KeepOpen(AtomicBool);

/// Switches the tray icon style, ticks it in the menu and keeps it.
fn use_icon_style(app: &AppHandle, style: &str) {
    let style = if style == "color" { "color" } else { "outline" };
    apply_icon(app, style);
    if let Some(items) = app.try_state::<Items>() {
        for (item, s) in items.icon_styles.iter().zip(ICON_STYLES) {
            let _ = item.set_checked(s.0 == style);
        }
    }
    write_setting(app, "symbol.txt", style);
}

fn shortcut_label(id: &str) -> String {
    let key = SHORTCUTS.iter().find(|s| s.0 == id).map_or("Z", |s| s.3);
    format!("{MODIFIER_LABEL}{key}")
}

/// A shortcut to open the window: one of SHORTCUTS, or "custom" with an
/// accelerator such as "Control+Shift+KeyK" and the label the page made for it.
#[derive(Clone)]
struct Chosen {
    id: String,
    accel: String,
    label: String,
}

/// The shortcut in use; None when none could be registered.
#[derive(Default)]
struct Current(Mutex<Option<Chosen>>);

fn preset(id: &str) -> Option<Chosen> {
    SHORTCUTS.iter().find(|s| s.0 == id).map(|s| Chosen {
        id: s.0.to_string(),
        accel: format!("Control+Alt+{}", if cfg!(target_os = "macos") { s.1 } else { s.2 }),
        label: shortcut_label(s.0),
    })
}

/// An own combination needs two modifiers, one of them ⌃, ⌥ or ⌘ (Ctrl, Alt or Win):
/// a single one would take ⌘V, Strg+C or a typed character (⌥L for @) from every app.
fn custom(accel: &str, label: &str) -> Option<Chosen> {
    let shortcut: Shortcut = accel.parse().ok()?;
    let label: String = label.trim().chars().take(40).collect();
    let mods = shortcut.mods;
    (mods.intersects(Modifiers::CONTROL | Modifiers::ALT | Modifiers::SUPER) && mods.bits().count_ones() >= 2).then(|| Chosen {
        id: "custom".into(),
        accel: accel.to_string(),
        label: if label.is_empty() { accel.to_string() } else { label },
    })
}

/// Kept in tastenkombination.txt: the preset id, or "custom", accelerator and label on one line, tab-separated.
fn saved_shortcut(app: &AppHandle) -> Option<Chosen> {
    let value = read_setting(app, "tastenkombination.txt")?;
    match value.strip_prefix("custom\t").and_then(|rest| rest.split_once('\t')) {
        Some((accel, label)) => custom(accel, label),
        None => preset(&value),
    }
}

/// Registers the given shortcut. If the system or another app already uses it,
/// the previous one stays, or Z when there was none, and the answer says so.
fn use_shortcut(app: &AppHandle, next: Chosen) -> Result<String, String> {
    let shortcuts = app.global_shortcut();
    let _ = shortcuts.unregister_all();
    let register = |c: &Chosen| shortcuts.register(c.accel.as_str()).is_ok();
    if register(&next) {
        set_current(app, Some(next.clone()), true);
        return Ok(next.label);
    }
    let previous = app.state::<Current>().0.lock().unwrap().clone();
    let fallback = previous.filter(|c| c.accel != next.accel && register(c)).or_else(|| preset("z").filter(|z| register(z)));
    // Not saved: at the next start the chosen one is tried again (another app may have taken it only for now).
    set_current(app, fallback, false);
    Err(format!("{} ist schon belegt, vom System oder einer anderen App.", next.label))
}

/// Keeps the shortcut in use, shows it in the menu and, if `save`, in tastenkombination.txt.
fn set_current(app: &AppHandle, chosen: Option<Chosen>, save: bool) {
    if let Some(items) = app.try_state::<Items>() {
        let label = chosen.as_ref().map_or("nicht verfügbar".to_string(), |c| c.label.clone());
        let _ = items.open.set_text(format!("Zeichen öffnen ({label})"));
        let id = chosen.as_ref().map_or("", |c| c.id.as_str());
        for (item, s) in items.shortcuts.iter().zip(SHORTCUTS) {
            let _ = item.set_checked(s.0 == id);
        }
        let _ = items.custom.set_checked(id == "custom");
        let _ = items.custom.set_text(if id == "custom" { format!("Eigene: {label}") } else { "Eigene …".to_string() });
    }
    if let Some(c) = chosen.as_ref().filter(|_| save) {
        let value = if c.id == "custom" { format!("custom\t{}\t{}", c.accel, c.label) } else { c.id.clone() };
        write_setting(app, "tastenkombination.txt", &value);
    }
    *app.state::<Current>().0.lock().unwrap() = chosen;
}

fn window(app: &AppHandle) -> WebviewWindow {
    app.get_webview_window("main").expect("window main is defined in tauri.conf.json")
}

/// Opens the search window. `from_shortcut` is false when it was opened from the
/// tray menu: then there is no previous text field to return to.
fn open(app: &AppHandle, from_shortcut: bool) {
    let win = window(app);
    if win.is_visible().unwrap_or(false) {
        close(app);
        return;
    }
    let target = if from_shortcut { platform::capture() } else { platform::Target::default() };
    place(app, &win, target.anchor);
    let selection = target.selection.clone();
    let editable = target.editable;
    *app.state::<Target>().0.lock().unwrap() = target;
    let _ = win.show();
    let _ = win.set_focus();
    let mode = if editable && platform::trusted() { "insert" } else { "copy" };
    let _ = win.emit("shown", serde_json::json!({ "selection": selection, "mode": mode }));
}

/// Puts the window below the anchor (text cursor or mouse pointer), or above it
/// when there is no room, and keeps it on the screen.
fn place(app: &AppHandle, win: &WebviewWindow, anchor: Option<platform::Anchor>) {
    let anchor = anchor.unwrap_or_else(|| {
        let p = app.cursor_position().unwrap_or(PhysicalPosition::new(0.0, 0.0));
        // macOS reports the pointer in pixels of the primary screen's scale.
        if cfg!(target_os = "macos") {
            let scale = app.primary_monitor().ok().flatten().map_or(1.0, |m| m.scale_factor());
            platform::Anchor { x: p.x / scale, y: p.y / scale, height: 0.0, logical: true }
        } else {
            platform::Anchor { x: p.x, y: p.y, height: 0.0, logical: false }
        }
    });
    let monitors = app.available_monitors().unwrap_or_default();
    // Find the screen that contains the anchor and work in logical pixels on it.
    let found = monitors.iter().find_map(|m| {
        let scale = m.scale_factor();
        let (x, y, h) = if anchor.logical { (anchor.x, anchor.y, anchor.height) } else { (anchor.x / scale, anchor.y / scale, anchor.height / scale) };
        let pos = m.position().to_logical::<f64>(scale);
        let size = m.size().to_logical::<f64>(scale);
        (x >= pos.x && x < pos.x + size.width && y >= pos.y && y < pos.y + size.height).then_some((x, y, h, pos, size, scale))
    });
    let Some((x, y, h, pos, size, scale)) = found else {
        let _ = win.center();
        return;
    };
    // The window keeps the size the user dragged it to.
    let window_size = win.outer_size().map(|s| s.to_logical::<f64>(win.scale_factor().unwrap_or(1.0))).unwrap_or(tauri::LogicalSize::new(440.0, 540.0));
    let (window_width, window_height) = (window_size.width, window_size.height);
    let left = x.min(pos.x + size.width - window_width - GAP).max(pos.x + GAP);
    let mut top = y + h + GAP;
    if top + window_height > pos.y + size.height - GAP {
        top = (y - window_height - GAP).max(pos.y + GAP);
    }
    // macOS places windows in logical points; Windows and Linux convert a logical
    // position with the window's current screen, so give them physical pixels.
    if cfg!(target_os = "macos") {
        let _ = win.set_position(LogicalPosition::new(left.round(), top.round()));
    } else {
        let _ = win.set_position(PhysicalPosition::new((left * scale).round(), (top * scale).round()));
    }
}

/// Opens the window from the menu (if it is closed) with one of its panels.
fn show_panel(app: &AppHandle, event: &str) {
    if !window(app).is_visible().unwrap_or(false) {
        open(app, false);
    }
    let _ = window(app).emit(event, ());
}

/// Registers the shortcut in use again if a recording in the settings paused it.
fn resume_shortcut(app: &AppHandle) {
    let current = app.state::<Current>().0.lock().unwrap().clone();
    if let Some(c) = current {
        let shortcuts = app.global_shortcut();
        if !shortcuts.is_registered(c.accel.as_str()) {
            let _ = shortcuts.register(c.accel.as_str());
        }
    }
}

/// Hides the window and gives the focus back to the app that was active.
fn close(app: &AppHandle) {
    let _ = window(app).hide();
    resume_shortcut(app);
    platform::restore(app, &app.state::<Target>().0.lock().unwrap());
}

/// What the clipboard held before a paste, when it can be put back without loss.
enum Saved {
    Empty,
    Text(String),
    Image(arboard::ImageData<'static>),
    Files(Vec<std::path::PathBuf>),
}

impl Saved {
    /// None when the content has more than one form (formatted text, an image with
    /// a caption): that cannot be restored completely, so the text is typed instead.
    fn take(cb: &mut arboard::Clipboard) -> Option<Saved> {
        if let Ok(files) = cb.get().file_list() {
            if !files.is_empty() {
                return Some(Saved::Files(files));
            }
        }
        let text = cb.get_text().ok().filter(|t| !t.is_empty());
        let html = cb.get().html().ok().filter(|h| !h.is_empty());
        let image = cb.get_image().ok();
        match (text, html, image) {
            (None, None, None) => Some(Saved::Empty),
            (Some(text), None, None) => Some(Saved::Text(text)),
            (None, None, Some(image)) => Some(Saved::Image(image)),
            _ => None,
        }
    }

    fn restore(self, cb: &mut arboard::Clipboard) {
        let _ = match self {
            Saved::Empty => cb.clear(),
            Saved::Text(text) => cb.set_text(text),
            Saved::Image(image) => cb.set_image(image),
            Saved::Files(files) => cb.set().file_list(&files),
        };
    }
}

/// Runs a key action on the main thread (macOS needs that for the keyboard layout)
/// and waits for its result.
fn on_main(app: &AppHandle, action: impl FnOnce() -> bool + Send + 'static) -> bool {
    let (tx, rx) = std::sync::mpsc::channel();
    if app.run_on_main_thread(move || { let _ = tx.send(action()); }).is_err() {
        return false;
    }
    rx.recv_timeout(Duration::from_secs(5)).unwrap_or(false)
}

/// Waits until the app or window that had the focus at the shortcut is in front
/// again. If another one comes to the front meanwhile, no key goes out.
fn target_back(app: &AppHandle) -> bool {
    let target = { let t = app.state::<Target>(); let t = t.0.lock().unwrap(); platform::Target { window: t.window, ..platform::Target::default() } };
    sleep(Duration::from_millis(120));
    for _ in 0..20 {
        match platform::target_in_front(&target) {
            None => return true,
            Some(true) => {
                // Let the app give the focus back to its text field.
                sleep(Duration::from_millis(60));
                return platform::target_in_front(&target) != Some(false);
            }
            Some(false) => sleep(Duration::from_millis(30)),
        }
    }
    false
}

/// Inserts or copies the chosen text; returns "inserted", "copied" or "failed".
fn take(app: &AppHandle, text: String, editable: bool, certain: bool) -> &'static str {
    let clipboard = app.state::<Clipboard>();
    let mut guard = clipboard.0.lock().unwrap();
    let copy = |guard: &mut Option<arboard::Clipboard>| guard.as_mut().is_some_and(|cb| cb.set_text(text.clone()).is_ok());
    let mut copied = false;
    if !editable || !certain {
        // Copy too when the text field was not recognised, so nothing is lost.
        copied = copy(&mut guard);
        if !editable {
            return if copied { "copied" } else { "failed" };
        }
    }
    if !target_back(app) {
        // Another window came to the front: copy instead of typing into it.
        if !copied {
            copied = copy(&mut guard);
        }
        return if copied { "copied" } else { "failed" };
    }
    // One line is typed: the clipboard stays untouched. Several lines are pasted
    // (typing a line break could send a message), unless the clipboard holds
    // something that could not be put back without loss.
    let saved = if text.contains('\n') && certain { guard.as_mut().and_then(Saved::take) } else { None };
    let Some(saved) = saved else {
        let typed = { let text = text.clone(); on_main(app, move || platform::type_text(&text)) };
        return if typed { "inserted" } else if copied || copy(&mut guard) { "copied" } else { "failed" };
    };
    let Some(cb) = guard.as_mut() else { return "failed" };
    if cb.set_text(text.clone()).is_err() {
        return "failed";
    }
    let ours = platform::clipboard_version();
    if !on_main(app, platform::paste) {
        // The text stays in the clipboard to paste by hand.
        return "copied";
    }
    // Put back what was there, after slow apps have pasted too, but only while the
    // clipboard still holds our text: something copied meanwhile stays.
    sleep(Duration::from_millis(900));
    let unchanged = match (ours, platform::clipboard_version()) {
        (Some(a), Some(b)) => a == b,
        _ => cb.get_text().ok().as_deref() == Some(text.as_str()),
    };
    if unchanged {
        saved.restore(cb);
    }
    "inserted"
}

/// Called by the page with the chosen character. The answer says what happened.
#[tauri::command]
async fn pick(app: AppHandle, text: String) -> String {
    let (editable, certain) = { let t = app.state::<Target>(); let t = t.0.lock().unwrap(); (t.editable, t.certain) };
    close(&app);
    tauri::async_runtime::spawn_blocking(move || take(&app, text, editable, certain)).await.unwrap_or("failed").to_string()
}

#[tauri::command]
fn hide(app: AppHandle) {
    close(&app);
}

/// The system's text size as a factor, if the system has one to read.
#[tauri::command]
fn text_scale() -> Option<f64> {
    platform::text_scale()
}

/// Whether inserting can work (macOS needs the Accessibility permission).
#[tauri::command]
fn permission() -> bool {
    platform::trusted()
}

#[tauri::command]
fn open_permission() {
    platform::open_permission_settings();
}

/// Everything the settings panel shows.
#[tauri::command]
fn settings(app: AppHandle) -> serde_json::Value {
    let current = app.state::<Current>().0.lock().unwrap().clone();
    let presets: Vec<_> = SHORTCUTS.iter().map(|s| serde_json::json!({ "id": s.0, "label": shortcut_label(s.0) })).collect();
    serde_json::json!({
        "shortcut": current.map(|c| serde_json::json!({ "id": c.id, "label": c.label })),
        "presets": presets,
        "icon": if read_setting(&app, "symbol.txt").as_deref() == Some("color") { "color" } else { "outline" },
        "autostart": app.autolaunch().is_enabled().unwrap_or(false),
        "system": if cfg!(target_os = "macos") { "mac" } else if cfg!(windows) { "windows" } else { "linux" },
    })
}

/// Switches to a preset or an own combination; the answer is its label or why it failed.
#[tauri::command]
fn set_shortcut(app: AppHandle, id: String, accel: Option<String>, label: Option<String>) -> Result<String, String> {
    let next = if id == "custom" {
        custom(accel.as_deref().unwrap_or_default(), label.as_deref().unwrap_or_default())
            .ok_or_else(|| "Die Kombination braucht zwei Sondertasten, darunter ⌃, ⌥ oder ⌘ bzw. Strg, Alt oder Win.".to_string())?
    } else {
        preset(&id).ok_or_else(|| "Unbekannte Tastenkombination.".to_string())?
    };
    use_shortcut(&app, next)
}

/// While the page records a new combination the current one must not fire.
#[tauri::command]
fn pause_shortcut(app: AppHandle, paused: bool) {
    let shortcuts = app.global_shortcut();
    let _ = shortcuts.unregister_all();
    if !paused {
        if let Some(c) = app.state::<Current>().0.lock().unwrap().as_ref() {
            let _ = shortcuts.register(c.accel.as_str());
        }
    }
}

#[tauri::command]
fn set_icon(app: AppHandle, style: String) {
    use_icon_style(&app, &style);
}

/// Turns starting at login on or off; the answer is the state afterwards.
#[tauri::command]
fn set_autostart(app: AppHandle, on: bool) -> bool {
    let manager = app.autolaunch();
    let _ = if on { manager.enable() } else { manager.disable() };
    let now = manager.is_enabled().unwrap_or(false);
    if let Some(items) = app.try_state::<Items>() {
        let _ = items.autostart.set_checked(now);
    }
    now
}

/// Saves favourites and snippets as a file in Downloads; the answer is its path.
#[tauri::command]
async fn export_data(app: AppHandle, name: String, json: String) -> Result<String, String> {
    let name: String = name.chars().filter(|c| c.is_ascii_alphanumeric() || "-_.".contains(*c)).collect();
    if !name.ends_with(".json") || name.starts_with('.') {
        return Err("Ungültiger Dateiname.".into());
    }
    let dir = app.path().download_dir().map_err(|_| "Kein Download-Ordner gefunden.".to_string())?;
    let file = dir.join(&name);
    std::fs::write(&file, json).map_err(|e| format!("Speichern nicht möglich: {e}"))?;
    Ok(file.display().to_string())
}

#[tauri::command]
fn keep_open(app: AppHandle, on: bool) {
    app.state::<KeepOpen>().0.store(on, Ordering::Relaxed);
}

/// True once, on the first start: the page then shows the short guide.
#[tauri::command]
fn first_run(app: AppHandle) -> bool {
    let first = read_setting(&app, "willkommen.txt").is_none();
    if first {
        write_setting(&app, "willkommen.txt", "1");
    }
    first
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _shortcut, event| {
                    if event.state == ShortcutState::Pressed {
                        open(app, true);
                    }
                })
                .build(),
        )
        .manage(Target::default())
        .manage(Current::default())
        .manage(KeepOpen::default())
        .manage(Clipboard(Mutex::new(arboard::Clipboard::new().ok())))
        .invoke_handler(tauri::generate_handler![
            pick, hide, permission, open_permission, text_scale, settings, set_shortcut, pause_shortcut,
            set_icon, set_autostart, export_data, keep_open, first_run
        ])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);
            platform::request_permissions();

            let open_item = MenuItem::with_id(app, "open", "Zeichen öffnen", true, None::<&str>)?;
            let snippets_item = MenuItem::with_id(app, "snippets", "Textbausteine bearbeiten …", true, None::<&str>)?;
            let settings_item = MenuItem::with_id(app, "settings", "Einstellungen …", true, None::<&str>)?;
            let autostart = app.autolaunch().is_enabled().unwrap_or(false);
            let autostart_item = CheckMenuItem::with_id(app, "autostart", "Beim Anmelden starten", true, autostart, None::<&str>)?;
            let shortcut_items = SHORTCUTS
                .iter()
                .map(|s| CheckMenuItem::with_id(app, format!("shortcut:{}", s.0), shortcut_label(s.0), true, false, None::<&str>))
                .collect::<Result<Vec<_>, _>>()?;
            let custom_item = CheckMenuItem::with_id(app, "shortcut-custom", "Eigene …", true, false, None::<&str>)?;
            let mut shortcut_refs: Vec<&dyn tauri::menu::IsMenuItem<Wry>> = shortcut_items.iter().map(|i| i as _).collect();
            shortcut_refs.push(&custom_item);
            let shortcut_menu = Submenu::with_items(app, "Tastenkombination", true, &shortcut_refs)?;
            let icon_items = ICON_STYLES
                .iter()
                .map(|(id, label)| CheckMenuItem::with_id(app, format!("icon:{id}"), *label, true, false, None::<&str>))
                .collect::<Result<Vec<_>, _>>()?;
            let icon_refs: Vec<&dyn tauri::menu::IsMenuItem<Wry>> = icon_items.iter().map(|i| i as _).collect();
            let icon_title = if cfg!(target_os = "macos") { "Symbol in der Menüleiste" } else { "Symbol im Infobereich" };
            let icon_menu = Submenu::with_items(app, icon_title, true, &icon_refs)?;
            let library_items = LIBRARIES
                .iter()
                .enumerate()
                .map(|(i, (name, licence, _))| MenuItem::with_id(app, format!("library:{i}"), format!("{name} · {licence}"), true, None::<&str>))
                .collect::<Result<Vec<_>, _>>()?;
            let library_refs: Vec<&dyn tauri::menu::IsMenuItem<Wry>> = library_items.iter().map(|i| i as _).collect();
            let library_menu = Submenu::with_items(app, "Verwendete Bibliotheken", true, &library_refs)?;
            let copyright = MenuItem::with_id(app, "copyright", format!("© {} Max Wilfinger", env!("BUILD_YEAR")), false, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Beenden", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[
                &open_item,
                &snippets_item,
                &settings_item,
                &PredefinedMenuItem::separator(app)?,
                &shortcut_menu,
                &icon_menu,
                &autostart_item,
                &PredefinedMenuItem::separator(app)?,
                &library_menu,
                &copyright,
                &PredefinedMenuItem::separator(app)?,
                &quit_item,
            ])?;
            app.manage(Items { open: open_item, shortcuts: shortcut_items, custom: custom_item, icon_styles: icon_items, autostart: autostart_item });
            let chosen = saved_shortcut(app.handle()).or_else(|| preset("z")).expect("Z is a preset");
            let _ = use_shortcut(app.handle(), chosen);

            TrayIconBuilder::with_id("main")
                .icon(app.default_window_icon().expect("icon in tauri.conf.json").clone())
                .tooltip("Zeichen")
                .menu(&menu)
                .show_menu_on_left_click(true)
                // The taskbar may have changed between light and dark meanwhile.
                .on_tray_icon_event(|tray, event| {
                    if matches!(event, TrayIconEvent::Click { .. } | TrayIconEvent::Enter { .. }) {
                        let app = tray.app_handle();
                        apply_icon(app, &read_setting(app, "symbol.txt").unwrap_or_default());
                    }
                })
                .on_menu_event(move |app, event| match event.id.as_ref() {
                    "open" => open(app, false),
                    "snippets" => show_panel(app, "edit-snippets"),
                    "settings" | "shortcut-custom" => {
                        show_panel(app, "settings");
                        // The menu ticks the item itself; the panel decides.
                        let current = app.state::<Current>().0.lock().unwrap().clone();
                        set_current(app, current, false);
                    }
                    "quit" => app.exit(0),
                    "autostart" => {
                        let on = !app.autolaunch().is_enabled().unwrap_or(false);
                        set_autostart(app.clone(), on);
                    }
                    id => {
                        if let Some(id) = id.strip_prefix("shortcut:") {
                            if let Some(next) = preset(id) {
                                let _ = use_shortcut(app, next);
                            }
                        } else if let Some(style) = id.strip_prefix("icon:") {
                            use_icon_style(app, style);
                        } else if let Some((_, _, url)) = id.strip_prefix("library:").and_then(|i| i.parse::<usize>().ok()).and_then(|i| LIBRARIES.get(i)) {
                            open_url(url);
                        }
                    }
                })
                .build(app)?;
            use_icon_style(app.handle(), &read_setting(app.handle(), "symbol.txt").unwrap_or_default());

            // The size the user dragged the window to, kept as "width height" in logical pixels.
            if let Some((w, h)) = read_setting(app.handle(), "fenster.txt").and_then(|s| {
                let mut it = s.split_whitespace().filter_map(|n| n.parse::<f64>().ok());
                Some((it.next()?, it.next()?))
            }) {
                let _ = window(app.handle()).set_size(tauri::LogicalSize::new(w.clamp(320.0, 1200.0), h.clamp(300.0, 1200.0)));
            }

            platform::round_corners(&window(app.handle()));

            // The first start opens the window in the middle of the screen with a short guide.
            if read_setting(app.handle(), "willkommen.txt").is_none() {
                let win = window(app.handle());
                let _ = win.center();
                let _ = win.show();
                let _ = win.set_focus();
            }

            // Clicking elsewhere closes the window, like a menu.
            let handle = app.handle().clone();
            window(&handle).on_window_event(move |event| {
                match event {
                    WindowEvent::Focused(false) => {
                        if !handle.state::<KeepOpen>().0.load(Ordering::Relaxed) {
                            let _ = window(&handle).hide();
                            resume_shortcut(&handle);
                        }
                    }
                    WindowEvent::Resized(size) => {
                        let win = window(&handle);
                        if win.is_visible().unwrap_or(false) {
                            let s = size.to_logical::<f64>(win.scale_factor().unwrap_or(1.0));
                            write_setting(&handle, "fenster.txt", &format!("{} {}", s.width.round(), s.height.round()));
                        }
                    }
                    WindowEvent::ThemeChanged(_) => apply_icon(&handle, &read_setting(&handle, "symbol.txt").unwrap_or_default()),
                    _ => {}
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Zeichen");
}
