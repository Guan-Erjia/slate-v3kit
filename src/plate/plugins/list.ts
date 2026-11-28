import { Editor, Element, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlatePlugin } from '../core/types'
import { KEYS } from './keys'

const blockMatch = (editor: any) => (node: any) =>
  Element.isElement(node) && Editor.isBlock(editor, node)

/**
 * Plate keeps list metadata on paragraph nodes (`listStyleType`, `indent`)
 * instead of separate list elements. This plugin owns those transforms.
 */
export const ListPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.list,
  inject: {
    nodeProps: {
      targetPlugins: [KEYS.p],
      nodeKey: 'listStyleType',
      styleKey: 'listStyleType',
    },
  },
}).extendTransforms(({ editor }) => {
  const match = blockMatch(editor)

  const toggleList = () => {
    const { selection } = editor
    if (!selection) return

    const blocks = Array.from(
      Editor.nodes(editor as any, { at: selection, match }),
    ) as Array<[any, number[]]>

    if (!blocks.length) return

    const isList = blocks.every(([node]) => !!node.listStyleType)

    if (isList) {
      Transforms.unsetNodes(editor as any, 'listStyleType', { match })
    } else {
      Transforms.setNodes(editor as any, { listStyleType: 'disc' }, { match })
    }
  }

  const indent = () => {
    const { selection } = editor
    if (!selection) return

    const blocks = Array.from(
      Editor.nodes(editor as any, { at: selection, match }),
    ) as Array<[any, number[]]>

    if (!blocks.length) return

    Transforms.setNodes(
      editor as any,
      { indent: Math.min((blocks[0][0].indent ?? 0) + 1, 4) },
      { match },
    )
  }

  const outdent = () => {
    const { selection } = editor
    if (!selection) return

    const blocks = Array.from(
      Editor.nodes(editor as any, { at: selection, match }),
    ) as Array<[any, number[]]>

    if (!blocks.length) return

    Transforms.setNodes(
      editor as any,
      { indent: Math.max((blocks[0][0].indent ?? 0) - 1, 0) },
      { match },
    )
  }

  return { toggle: toggleList, indent, outdent }
}) as PlatePlugin
