// macOS: the Accessibility API tells which element has the focus and where its
// text cursor is. It needs the permission under System Settings → Privacy &
// Security → Accessibility, which also allows sending ⌘V.
use std::ffi::{c_char, c_void, CStr};

use core_foundation::base::{CFType, CFTypeRef, TCFType};
use core_foundation::boolean::CFBoolean;
use core_foundation::dictionary::CFDictionary;
use core_foundation::string::{CFString, CFStringRef};

use super::{Anchor, Target};

type AXUIElementRef = CFTypeRef;
const AX_SUCCESS: i32 = 0;
const AX_VALUE_CGRECT: u32 = 3;

#[repr(C)]
#[derive(Default, Clone, Copy)]
struct CGRect {
    x: f64,
    y: f64,
    width: f64,
    height: f64,
}

#[link(name = "ApplicationServices", kind = "framework")]
extern "C" {
    fn AXUIElementCreateSystemWide() -> AXUIElementRef;
    fn AXUIElementCopyAttributeValue(element: AXUIElementRef, attribute: CFStringRef, value: *mut CFTypeRef) -> i32;
    fn AXUIElementCopyParameterizedAttributeValue(element: AXUIElementRef, attribute: CFStringRef, parameter: CFTypeRef, value: *mut CFTypeRef) -> i32;
    fn AXValueGetValue(value: CFTypeRef, kind: u32, out: *mut c_void) -> bool;
    fn AXIsProcessTrustedWithOptions(options: CFTypeRef) -> bool;
    fn AXUIElementSetMessagingTimeout(element: AXUIElementRef, seconds: f32) -> i32;
    fn AXUIElementSetAttributeValue(element: AXUIElementRef, attribute: CFStringRef, value: CFTypeRef) -> i32;
    fn AXIsProcessTrusted() -> bool;
}

#[link(name = "AppKit", kind = "framework")]
extern "C" {}
extern "C" {
    fn objc_getClass(name: *const c_char) -> *mut c_void;
    fn sel_registerName(name: *const c_char) -> *mut c_void;
    fn objc_msgSend();
}

/// Sends an Objective-C message without arguments; R is the return type.
unsafe fn message<R>(receiver: *mut c_void, selector: &CStr) -> R {
    let send: unsafe extern "C" fn(*mut c_void, *mut c_void) -> R = std::mem::transmute(objc_msgSend as unsafe extern "C" fn());
    send(receiver, sel_registerName(selector.as_ptr()))
}

/// The process of the app in front (NSWorkspace), 0 if unknown.
fn frontmost_pid() -> i32 {
    unsafe {
        let workspace: *mut c_void = message(objc_getClass(c"NSWorkspace".as_ptr()), c"sharedWorkspace");
        if workspace.is_null() {
            return 0;
        }
        let app: *mut c_void = message(workspace, c"frontmostApplication");
        if app.is_null() {
            return 0;
        }
        message::<i32>(app, c"processIdentifier")
    }
}

/// Whether the app that had the focus at the shortcut is in front again.
pub fn target_in_front(target: &Target) -> Option<bool> {
    (target.window != 0).then(|| frontmost_pid() as isize == target.window)
}

/// The change count of the general pasteboard: it grows with every copy.
pub fn clipboard_version() -> Option<u64> {
    unsafe {
        let board: *mut c_void = message(objc_getClass(c"NSPasteboard".as_ptr()), c"generalPasteboard");
        (!board.is_null()).then(|| message::<isize>(board, c"changeCount") as u64)
    }
}

/// Reads an attribute; the returned object releases itself.
fn attribute(element: &CFType, name: &str) -> Option<CFType> {
    let mut value: CFTypeRef = std::ptr::null();
    let name = CFString::new(name);
    let status = unsafe { AXUIElementCopyAttributeValue(element.as_CFTypeRef(), name.as_concrete_TypeRef(), &mut value) };
    (status == AX_SUCCESS && !value.is_null()).then(|| unsafe { CFType::wrap_under_create_rule(value) })
}

fn text_cursor(element: &CFType, range: &CFType) -> Option<CGRect> {
    let mut value: CFTypeRef = std::ptr::null();
    let name = CFString::new("AXBoundsForRange");
    let status = unsafe {
        AXUIElementCopyParameterizedAttributeValue(element.as_CFTypeRef(), name.as_concrete_TypeRef(), range.as_CFTypeRef(), &mut value)
    };
    if status != AX_SUCCESS || value.is_null() {
        return None;
    }
    let value = unsafe { CFType::wrap_under_create_rule(value) };
    let mut rect = CGRect::default();
    let ok = unsafe { AXValueGetValue(value.as_CFTypeRef(), AX_VALUE_CGRECT, &mut rect as *mut CGRect as *mut c_void) };
    // Some apps answer with an empty rectangle at the origin; that is no position.
    (ok && (rect.x != 0.0 || rect.y != 0.0)).then_some(rect)
}

pub fn capture() -> Target {
    // The app in front when the shortcut was pressed; text goes only there (see main.rs).
    let pid = frontmost_pid() as isize;
    // Without the permission no keys can be sent: copy only.
    if !trusted() {
        return Target { window: pid, ..Target::default() };
    }
    // A focus that cannot be read: insert anyway and copy too, see `certain`.
    let unknown = Target { editable: true, certain: false, window: pid, ..Target::default() };
    let system = unsafe { CFType::wrap_under_create_rule(AXUIElementCreateSystemWide()) };
    // A hung app would otherwise block every query for several seconds.
    unsafe { AXUIElementSetMessagingTimeout(system.as_CFTypeRef(), 0.25) };
    // Electron apps (Slack, VS Code, Claude) build their accessibility tree only on request.
    let app = attribute(&system, "AXFocusedApplication");
    if let Some(app) = &app {
        let name = CFString::new("AXManualAccessibility");
        unsafe { AXUIElementSetAttributeValue(app.as_CFTypeRef(), name.as_concrete_TypeRef(), CFBoolean::true_value().as_CFTypeRef()) };
    }
    let focused = app.as_ref().and_then(|a| attribute(a, "AXFocusedUIElement")).or_else(|| attribute(&system, "AXFocusedUIElement"));
    // Some apps (Firefox until its accessibility starts) report no element: insert anyway.
    let Some(focused) = focused else { return unknown };
    let role = attribute(&focused, "AXRole")
        .and_then(|r| r.downcast::<CFString>())
        .map(|r| r.to_string())
        .unwrap_or_default();
    // A selection range marks a text element; a whole web page or a label is not one.
    let range = attribute(&focused, "AXSelectedTextRange");
    let text_role = matches!(role.as_str(), "AXTextField" | "AXTextArea" | "AXComboBox" | "AXSearchField");
    let editable = text_role || range.is_some() && !matches!(role.as_str(), "AXWebArea" | "AXStaticText" | "AXGroup");
    let anchor = range.as_ref().and_then(|r| text_cursor(&focused, r)).map(|rect| Anchor {
        x: rect.x,
        y: rect.y,
        height: rect.height,
        logical: true,
    });
    let selection = if editable {
        attribute(&focused, "AXSelectedText").and_then(|t| t.downcast::<CFString>()).map(|t| t.to_string()).unwrap_or_default()
    } else {
        String::new()
    };
    Target { editable, certain: true, anchor, selection, window: pid }
}

/// Whether macOS allows reading other apps and sending keys (Accessibility).
pub fn trusted() -> bool {
    unsafe { AXIsProcessTrusted() }
}

/// Opens System Settings at Privacy & Security → Accessibility. An entry that is
/// switched on there can still be void: macOS ties it to the exact build of an
/// unsigned app, so after an update it no longer applies. Without the permission
/// the entry is removed first and macOS asks again, so a fresh one is added.
pub fn open_permission_settings() {
    if !trusted() {
        let _ = std::process::Command::new("tccutil").args(["reset", "Accessibility", "com.maxwilfinger.zeichen"]).status();
        request_permissions();
    }
    let _ = std::process::Command::new("open").arg("x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility").spawn();
}

/// Hiding the app hands the focus back to the app that had it before.
pub fn restore(app: &tauri::AppHandle, _target: &Target) {
    let _ = app.hide();
}

/// Asks once for the Accessibility permission; macOS shows its own dialog.
pub fn request_permissions() {
    let key = CFString::new("AXTrustedCheckOptionPrompt");
    let options = CFDictionary::from_CFType_pairs(&[(key.as_CFType(), CFBoolean::true_value().as_CFType())]);
    unsafe { AXIsProcessTrustedWithOptions(options.as_CFTypeRef()) };
}
