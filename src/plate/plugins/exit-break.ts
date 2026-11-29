import { Editor, Element, Path, Point, Range, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor } from '../core/types'
import { KEYS } from './keys'

const HEADING_TYPES = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])

function getBlockEntry(editor: PlateEditor) {
  return Editor.above(editor as any, {
    match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
  }) as [any, number[]] | undefined
}

function selectionAtEnd(editor: PlateEditor, path: number[]) {
  if (!editor.selection) return false
  return Point.equals(editor.selection.anchor, Editor.end(editor as any, path))
}

function insertParagraphAfter(editor: PlateEditor, path: number[]) {
  Transforms.insertNodes(
    editor as any,
    { type: KEYS.p, children: [{ text: '' }] } as any,
    { at: Path.next(path as any), select: true },
  )
}

function handleExitBreak(editor: PlateEditor): boolean {
  const selection = editor.selection
  if (!selection || !Range.isCollapsed(selection)) return false

  const entry = getBlockEntry(editor)
  if (!entry) return false

  const [block, path] = entry
  const isEmpty = Editor.string(editor as any, path) === ''

  if (HEADING_TYPES.has(block.type)) {
    if (isEmpty) {
      Transforms.setNodes(editor as any, { type: KEYS.p }, { at: path })
      return true
    }
    if (selectionAtEnd(editor, path)) {
      insertParagraphAfter(editor, path)
      return true
    }
    return false
  }

  if (block.listStyleType) {
    if (isEmpty) {
      Transforms.unsetNodes(editor as any, ['listStyleType', 'indent'], { at: path })
      return true
    }
    return false
  }

  if (block.type === KEYS.blockquote) {
    if (isEmpty) {
      Transforms.setNodes(editor as any, { type: KEYS.p }, { at: path })
      return true
    }
    return false
  }

  if (isEmpty && path.length > 1) {
    const parent = Editor.parent(editor as any, path) as [any, number[]] | undefined
    if (parent?.[0]?.type === KEYS.blockquote) {
      Transforms.liftNodes(editor as any, { at: path })
      return true
    }
  }

  return false
}

/**
 * Enter exits the current block when it is an empty heading/list/blockquote,
 * or creates a paragraph after a heading at the end of the line.
 */
export const ExitBreakPlugin = createPlatePlugin({
  key: 'exitBreak',
  extendEditor: ({ editor }) => {
    const baseInsertBreak = editor.insertBreak
    editor.insertBreak = () => {
      if (handleExitBreak(editor)) return
      return baseInsertBreak()
    }
    return editor
  },
})

export { getBlockEntry as getExitBreakBlockEntry }
