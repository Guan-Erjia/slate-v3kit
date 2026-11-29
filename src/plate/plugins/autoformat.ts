import { Editor, Element, Path, Range, Text, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor } from '../core/types'
import { KEYS } from './keys'

let isApplying = false

function getBlockEntry(editor: PlateEditor, at: any) {
  return Editor.above(editor as any, {
    at,
    match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
  }) as [any, number[]] | undefined
}

function deletePrefix(editor: PlateEditor, textPath: number[], offset: number) {
  if (offset <= 0) return false

  Transforms.select(editor as any, {
    anchor: { path: textPath, offset: 0 },
    focus: { path: textPath, offset },
  })
  Transforms.delete(editor as any)
  return true
}

function applyBlockRule(
  editor: PlateEditor,
  block: any,
  blockPath: number[],
  textPath: number[],
  before: string,
): boolean {
  if (block.type !== KEYS.p || block.listStyleType) return false
  if (!Path.equals(textPath as any, [...blockPath, 0] as any)) return false

  let match: RegExpMatchArray | null

  if ((match = before.match(/^(#{1,6})\s$/))) {
    if (!deletePrefix(editor, textPath, before.length)) return false
    Transforms.setNodes(editor as any, { type: `h${match[1].length}` }, { at: blockPath })
    return true
  }

  if (/^>\s$/.test(before)) {
    if (!deletePrefix(editor, textPath, before.length)) return false
    Transforms.wrapNodes(
      editor as any,
      { type: KEYS.blockquote, children: [] } as any,
      { at: blockPath },
    )
    return true
  }

  if (/^[-*]\s$/.test(before)) {
    if (!deletePrefix(editor, textPath, before.length)) return false
    Transforms.setNodes(
      editor as any,
      { type: KEYS.p, listStyleType: 'disc', indent: 0 },
      { at: blockPath },
    )
    return true
  }

  if (/^\d+\.\s$/.test(before)) {
    if (!deletePrefix(editor, textPath, before.length)) return false
    Transforms.setNodes(
      editor as any,
      { type: KEYS.p, listStyleType: 'decimal', indent: 0 },
      { at: blockPath },
    )
    return true
  }

  return false
}

function applyInlineRule(editor: PlateEditor, textPath: number[], before: string): boolean {
  if (isApplying) return false

  const patterns: Array<{ type: string; re: RegExp }> = [
    { type: KEYS.bold, re: /\*\*([^*\n]+)\*\*$/ },
    { type: KEYS.strikethrough, re: /~~([^~\n]+)~~$/ },
    { type: KEYS.code, re: /`([^`\n]+)`$/ },
    { type: KEYS.italic, re: /(?<!\*)\*([^*\n]+)\*$/ },
  ]

  for (const pattern of patterns) {
    const match = before.match(pattern.re)
    if (!match) continue

    const full = match[0]
    const content = match[1]
    const start = before.length - full.length
    if (start < 0) continue

    const markerLength = full.startsWith('**') || full.startsWith('~~') ? 2 : 1
    const contentStart = start + markerLength
    const contentEnd = contentStart + content.length

    isApplying = true
    try {
      // Remove the closing marker first, then the opening marker.
      Transforms.delete(editor as any, {
        at: {
          anchor: { path: textPath, offset: contentEnd },
          focus: { path: textPath, offset: before.length },
        },
      })
      Transforms.delete(editor as any, {
        at: {
          anchor: { path: textPath, offset: start },
          focus: { path: textPath, offset: contentStart },
        },
      })

      // Mark the remaining content.
      Transforms.select(editor as any, {
        anchor: { path: textPath, offset: start },
        focus: { path: textPath, offset: start + content.length },
      })
      editor.addMark(pattern.type, true)
      Transforms.select(editor as any, { path: textPath, offset: start + content.length } as any)
    } finally {
      isApplying = false
    }

    return true
  }

  return false
}

function autoformat(editor: PlateEditor) {
  const selection = editor.selection
  if (!selection || !Range.isCollapsed(selection)) return

  const anchor = selection.anchor
  const [textNode, textPath] = Editor.node(editor as any, anchor.path) as [any, number[]]

  if (!Text.isText(textNode)) return

  const blockEntry = getBlockEntry(editor, anchor)
  if (!blockEntry) return

  const [block, blockPath] = blockEntry
  if (block.type === KEYS.codeBlock || block.type === KEYS.codeLine) return

  const before = textNode.text.slice(0, anchor.offset)

  if (applyBlockRule(editor, block, blockPath, textPath, before)) return
  if (block.type === KEYS.p || block.listStyleType) {
    applyInlineRule(editor, textPath, before)
  }
}

/**
 * Markdown-like shortcuts:
 *
 * - `# ` → heading
 * - `> ` → blockquote
 * - `- ` / `* ` → bulleted list
 * - `1. ` → numbered list
 * - `**text**`, `*text*`, `~~text~~`, `` `text` `` → marks
 */
export const AutoformatPlugin = createPlatePlugin({
  key: 'autoformat',
  extendEditor: ({ editor }) => {
    const baseInsertText = editor.insertText

    editor.insertText = (text: string, options?: any) => {
      const result = baseInsertText(text, options)

      if (!isApplying) {
        try {
          autoformat(editor)
        } catch {
          // Autoformat must never break typing.
        }
      }

      return result
    }

    return editor
  },
})
