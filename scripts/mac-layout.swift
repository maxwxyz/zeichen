// Reads the German Mac keyboard layout (macOS only) and prints JSON:
//   chars: character -> keys that type it ("⌥ ⇧ W"), fewest modifiers first
//   keys:  key code -> [plain, ⇧, ⌥, ⌥ ⇧] output; dead keys carry a trailing "␣"
// swiftc -O scripts/mac-layout.swift -o /tmp/kl && /tmp/kl > scripts/mac-de.json
import Carbon
import Foundation

let props = [kTISPropertyInputSourceID as String: "com.apple.keylayout.German"] as CFDictionary
guard let list = TISCreateInputSourceList(props, true)?.takeRetainedValue() as? [TISInputSource], let src = list.first,
      let ptr = TISGetInputSourceProperty(src, kTISPropertyUnicodeKeyLayoutData) else { print("{}"); exit(1) }
let data = Unmanaged<CFData>.fromOpaque(ptr).takeUnretainedValue() as Data

// Modifier state is the event modifier mask >> 8: shift = 2, option = 8.
let mods: [(UInt32, String)] = [(0, ""), (2, "⇧ "), (8, "⌥ "), (10, "⌥ ⇧ ")]
func tr(_ code: UInt16, _ mod: UInt32, _ dead: inout UInt32) -> String {
  var len = 0
  var chars = [UniChar](repeating: 0, count: 8)
  data.withUnsafeBytes { raw in
    let lay = raw.bindMemory(to: UCKeyboardLayout.self).baseAddress!
    UCKeyTranslate(lay, code, UInt16(kUCKeyActionDown), mod, UInt32(LMGetKbdType()), 0, &dead, 8, &len, &chars)
  }
  return String(utf16CodeUnits: chars, count: len)
}
// Output of one key; a dead key yields its accent (accent + space).
func output(_ code: UInt16, _ mod: UInt32) -> (String, Bool) {
  var d: UInt32 = 0
  let s = tr(code, mod, &d)
  if d != 0 { var d2 = d; return (tr(49, 0, &d2), true) }
  return (s, false)
}

var names: [UInt16: String] = [:]
var keys: [String: [String]] = [:]
for code in UInt16(0)..<UInt16(51) {
  let (s, _) = output(code, 0)
  if !s.isEmpty && s != " " && s.unicodeScalars.allSatisfy({ $0.value >= 0x20 }) { names[code] = s.uppercased() }
}
names[49] = "␣"

var chars: [String: String] = [:]
for (m, label) in mods {
  for code in UInt16(0)..<UInt16(51) {
    guard let kn = names[code] else { continue }
    let (s, dead) = output(code, m)
    guard s.unicodeScalars.count == 1, let v = s.unicodeScalars.first?.value, v >= 0x20 else { continue }
    if chars[s] == nil { chars[s] = label + kn + (dead ? " ␣" : "") }
  }
}
for code in names.keys where code != 49 {
  keys[String(code)] = mods.map { m in let (s, dead) = output(code, m.0); return s + (dead ? "␣" : "") }
}
let json = try! JSONSerialization.data(withJSONObject: ["chars": chars, "keys": keys], options: [.sortedKeys])
print(String(data: json, encoding: .utf8)!)
