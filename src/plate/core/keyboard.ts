import type { PlateEditor } from './types'

const MODIFIER_ALIASES: Record<string, string> = {
  alt: 'alt',
  option: 'alt',
  cmd: 'meta',
  command: 'meta',
  ctrl: 'ctrl',
  control: 'ctrl',
  meta: 'meta',
  mod: 'mod',
  shift: 'shift',
}

/**
 * Checks a keyboard event against a Plate-style hotkey string such as
 * `Mod+b`, `Mod+Shift+x` or `Alt+ArrowUp`.
 */
export function isHotkey(event: KeyboardEvent, hotkey: string): boolean {
  const parts = hotkey
    .split('+')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)

  if (!parts.length) return false

  const key = parts.pop()!
  const modifiers = new Set(parts.map((part) => MODIFIER_ALIASES[part] ?? part))

  const wantsMod = modifiers.has('mod')
  const wantsCtrl = modifiers.has('ctrl')
  const wantsMeta = modifiers.has('meta')
  const wantsShift = modifiers.has('shift')
  const wantsAlt = modifiers.has('alt')

  if (wantsMod) {
    if (!(event.metaKey || event.ctrlKey)) return false
  } else {
    if (wantsCtrl !== event.ctrlKey) return false
    if (wantsMeta !== event.metaKey) return false
  }

  if (wantsShift !== event.shiftKey) return false
  if (wantsAlt !== event.altKey) return false

  const eventKey = event.key.toLowerCase()
  if (eventKey === key) return true

  // Support `Space` being reported as ` `.
  if (key === 'space' && eventKey === ' ') return true

  return false
}

export function handleKeyDown(editor: PlateEditor, event: KeyboardEvent): boolean {
  const shortcuts = editor.meta?.pluginCache?.shortcuts ?? []

  for (const shortcut of shortcuts) {
    const keys = Array.isArray(shortcut.keys) ? shortcut.keys : [shortcut.keys]

    if (!keys.some((hotkey) => isHotkey(event, String(hotkey)))) continue

    const handled = shortcut.handler?.({ editor, event })
    if (handled === false) continue

    if (shortcut.preventDefault !== false) {
      event.preventDefault()
    }

    return true
  }

  return false
}
