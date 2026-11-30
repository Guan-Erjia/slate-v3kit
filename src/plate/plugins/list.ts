import { Editor, Element, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor, PlatePlugin } from '../core/types'
import { KEYS } from './keys'

const blockMatch = (editor: any) => (node: any) =>
  Element.isElement(node) && Editor.isBlock(editor, node)

function getSelectedBlocks(editor: PlateEditor): Array<[any, number[]]> {
  const { selection } = editor
  if (!selection) return []

  return Array.from(
    Editor.nodes(editor as any, { at: selection, match: blockMatch(editor) }),
  ) as Array<[any, number[]]>
}

function setList(editor: PlateEditor, listStyleType: string): boolean {
  const blocks = getSelectedBlocks(editor)
  if (!blocks.length) return false

  const isActive = blocks.every(([node]) => node.listStyleType === listStyleType)

  if (isActive) {
    Transforms.unsetNodes(editor as any, ['listStyleType', 'indent', 'checked'], {
      match: blockMatch(editor),
    })
  } else {
    Transforms.setNodes(
      editor as any,
      { type: KEYS.p, listStyleType, indent: 0, checked: false },
      { match: blockMatch(editor) },
    )
  }

  return true
}

function applyList(editor: PlateEditor, listStyleType: string): boolean {
  const blocks = getSelectedBlocks(editor)
  if (!blocks.length) return false

  Transforms.setNodes(
    editor as any,
    { type: KEYS.p, listStyleType, indent: 0, checked: false },
    { match: blockMatch(editor) },
  )
  return true
}

function clearList(editor: PlateEditor): boolean {
  const blocks = getSelectedBlocks(editor)
  if (!blocks.length) return false

  Transforms.unsetNodes(editor as any, ['listStyleType', 'indent', 'checked'], {
    match: blockMatch(editor),
  })
  return true
}

function changeIndent(editor: PlateEditor, delta: number): boolean {
  const blocks = getSelectedBlocks(editor)
  if (!blocks.length) return false

  const isList = blocks.some(([node]) => !!node.listStyleType)
  if (!isList) return false

  const current = Math.max(...blocks.map(([node]) => node.indent ?? 0))
  const next = Math.min(Math.max(current + delta, 0), 4)

  if (next === current) return true

  Transforms.setNodes(editor as any, { indent: next }, { match: blockMatch(editor) })
  return true
}

/**
 * Plate stores list metadata on paragraph nodes (`listStyleType` / `indent`).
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
  shortcuts: {
    toggleBulleted: { keys: ['Mod+Alt+1'] },
    toggleNumbered: { keys: ['Mod+Alt+2'] },
    indent: { keys: ['Tab'] },
    outdent: { keys: ['Shift+Tab'] },
  },
})
  .extendApi(({ editor }) => ({
    list: {
      isActive: (listStyleType: string) => {
        const blocks = getSelectedBlocks(editor)
        return blocks.length > 0 && blocks.every(([node]) => node.listStyleType === listStyleType)
      },
      isIndented: () => {
        const blocks = getSelectedBlocks(editor)
        return blocks.some(([node]) => (node.indent ?? 0) > 0)
      },
    },
  }))
  .extendTransforms(({ editor }) => ({
    toggle: () => setList(editor, 'disc'),
    toggleBulleted: () => setList(editor, 'disc'),
    toggleNumbered: () => setList(editor, 'decimal'),
    toggleTodo: () => setList(editor, 'todo'),
    setBulleted: () => applyList(editor, 'disc'),
    setNumbered: () => applyList(editor, 'decimal'),
    setTodo: () => applyList(editor, 'todo'),
    clear: () => clearList(editor),
    indent: () => changeIndent(editor, 1),
    outdent: () => changeIndent(editor, -1),
  })) as PlatePlugin

export { getSelectedBlocks as getSelectedListBlocks }
