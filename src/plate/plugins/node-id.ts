import { Element, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor } from '../core/types'

const ID_KEY = 'id'

const createId = () =>
  typeof globalThis.crypto?.randomUUID === 'function'
    ? globalThis.crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

function addIds(node: any) {
  if (!Element.isElement(node)) return
  if (!node[ID_KEY]) node[ID_KEY] = createId()
  node.children?.forEach((child: any) => addIds(child))
}

function ensureNodeId(editor: PlateEditor, entry: any) {
  const [node, path] = entry ?? []
  if (!node || !path || !Element.isElement(node)) return false
  if (node[ID_KEY]) return false

  Transforms.setNodes(editor as any, { [ID_KEY]: createId() }, { at: path })
  return true
}

/**
 * Adds stable `id` props to element nodes. Useful for DnD, comments, TOC and
 * future collaboration features.
 */
export const NodeIdPlugin = createPlatePlugin({
  key: 'nodeId',
  extendEditor: ({ editor }) => {
    const baseApply = editor.apply
    editor.apply = (operation: any) => {
      if (operation.type === 'insert_node') {
        addIds(operation.node)
      }
      if (operation.type === 'split_node' && operation.properties?.type) {
        operation.properties[ID_KEY] = createId()
      }
      return baseApply(operation)
    }

    const baseNormalizeNode = editor.normalizeNode
    editor.normalizeNode = (entry: any) => {
      if (ensureNodeId(editor, entry)) return
      baseNormalizeNode(entry)
    }

    return editor
  },
})
