"""The keyboard layout: one list of keys, shared by the model and the lettering on the caps."""

PITCH = 0.0395  # metres for one key width
ROWS = [
    [("Backquote", "`", 1)] + [(f"Digit{c}", c, 1) for c in "1234567890"] + [("Minus", "-", 1), ("Equal", "=", 1), ("Backspace", "delete", 2)],
    [("Tab", "tab", 1.5)] + [(f"Key{c}", c, 1) for c in "QWERTYUIOP"] + [("BracketLeft", "[", 1), ("BracketRight", "]", 1), ("Backslash", "\\", 1.5)],
    [("CapsLock", "caps", 1.75)] + [(f"Key{c}", c, 1) for c in "ASDFGHJKL"] + [("Semicolon", ";", 1), ("Quote", "'", 1), ("Enter", "return", 2.25)],
    [("ShiftLeft", "shift", 2.25)] + [(f"Key{c}", c, 1) for c in "ZXCVBNM"] + [("Comma", ",", 1), ("Period", ".", 1), ("Slash", "/", 1), ("ShiftRight", "shift", 2.75)],
    [("ControlLeft", "ctrl", 1.25), ("AltLeft", "alt", 1.25), ("MetaLeft", "cmd", 1.25), ("Space", "", 6.25), ("MetaRight", "cmd", 1.25), ("AltRight", "alt", 1.25), ("ContextMenu", "fn", 1.25), ("ControlRight", "ctrl", 1.25)],
]


def keys():
    """(code, label, x, z, width) for each key, centred on the keyboard."""
    out = []
    for r, row in enumerate(ROWS):
        x = -7.5 * PITCH
        for code, label, u in row:
            w = u * PITCH
            out.append((code, label, x + w / 2, (r - 2) * PITCH, w))
            x += w
    return out
