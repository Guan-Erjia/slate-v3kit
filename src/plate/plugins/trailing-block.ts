import { Element, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor } from '../core/types'
import { KEYS } from './keys'

function ensureTrailingBlock(editor: PlateEditor, entry: any) {
  const [node, path] = entry ?? []
  if (!path || path.length !== 0 || !Array.isArray(node?.children)) return
  if (node.children.length === 0) return

  const last = node.children[node.children.length - 1]

  if (Element.isElement(last) && (last as any).type === KEYS.p) return

  Transforms.insertNodes(
    editor as any,
    { type: KEYS.p, children: [{ text: '' }] } as any,
    { at: [node.children.length] },
  )
}

/**
 * Always keeps an empty paragraph as the last root block, so users can click
 * below tables/media/code blocks and continue typing.
 */
export const TrailingBlockPlugin = createPlatePlugin({
  key: 'trailingBlock',
  extendEditor: ({ editor }) => {
    const baseNormalizeNode = editor.normalizeNode

    editor.normalizeNode = (entry: any) => {
      baseNormalizeNode(entry)
      ensureTrailingBlock(editor, entry)
    }

    return editor
  },
})
