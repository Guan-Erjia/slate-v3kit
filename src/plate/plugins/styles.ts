import { Editor, Element, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor, PlatePlugin } from '../core/types'

const BLOCK_TYPES = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote']

const blockMatch = (editor: any) => (node: any) =>
  Element.isElement(node) && Editor.isBlock(editor, node)

function getSelectedBlocks(editor: PlateEditor): Array<[any, number[]]> {
  const { selection } = editor
  if (!selection) return []

  return Array.from(
    Editor.nodes(editor as any, { at: selection, match: blockMatch(editor) }),
  ) as Array<[any, number[]]>
}

function getBlockValue(editor: PlateEditor, key: string) {
  const { selection } = editor
  if (!selection) return undefined

  const [entry] = Editor.nodes(editor as any, {
    at: selection,
    mode: 'lowest',
    match: blockMatch(editor),
  }) as any

  return entry?.[0]?.[key]
}

function setBlockValue(editor: PlateEditor, key: string, value: any, defaultValue: any) {
  const blocks = getSelectedBlocks(editor)
  if (!blocks.length) return

  if (value === defaultValue || value === undefined || value === null || value === '') {
    Transforms.unsetNodes(editor as any, key, { match: blockMatch(editor) })
  } else {
    Transforms.setNodes(editor as any, { [key]: value }, { match: blockMatch(editor) })
  }
}

function createMarkValuePlugin(key: string, styleKey: string): PlatePlugin {
  return createPlatePlugin({
    key,
    node: { isLeaf: true, type: key },
    inject: { nodeProps: { nodeKey: key, styleKey } },
  })
    .extendApi(({ editor }) => ({
      [key]: {
        get: () => (Editor.marks(editor as any) as any)?.[key],
        set: (value: string | null) => {
          if (value) {
            editor.addMark(key, value)
          } else {
            editor.removeMark(key)
          }
        },
      },
    }))
    .extendTransforms(({ editor }) => ({
      set: (value: string | null) => {
        if (value) {
          editor.addMark(key, value)
        } else {
          editor.removeMark(key)
        }
      },
    })) as PlatePlugin
}

export const FontColorPlugin = createMarkValuePlugin('color', 'color')
export const BackgroundColorPlugin = createMarkValuePlugin('backgroundColor', 'backgroundColor')
export const FontSizePlugin = createMarkValuePlugin('fontSize', 'fontSize')

export const HighlightPlugin: PlatePlugin = createPlatePlugin({
  key: 'highlight',
  node: { isLeaf: true, type: 'highlight' },
  render: { as: 'mark' },
}).extendTransforms(({ editor, type }) => ({
  toggle: () => editor.tf.toggleMark(type),
})) as PlatePlugin

function createBlockValuePlugin(
  key: string,
  styleKey: string,
  defaultValue: any,
  nodeType: string,
): PlatePlugin {
  return createPlatePlugin({
    key,
    node: { type: nodeType },
    inject: {
      nodeProps: {
        nodeKey: key,
        styleKey,
        defaultNodeValue: defaultValue,
        targetPlugins: BLOCK_TYPES,
      },
    },
  })
    .extendApi(({ editor }) => ({
      [key]: {
        get: () => getBlockValue(editor, key) ?? defaultValue,
        set: (value: any) => setBlockValue(editor, key, value, defaultValue),
      },
    }))
    .extendTransforms(({ editor }) => ({
      set: (value: any) => setBlockValue(editor, key, value, defaultValue),
    })) as PlatePlugin
}

export const TextAlignPlugin = createBlockValuePlugin('align', 'textAlign', 'start', 'align')
export const LineHeightPlugin = createBlockValuePlugin('lineHeight', 'lineHeight', 1.5, 'lineHeight')

export const TextStyleKit = createPlatePlugin({
  key: 'textStyleKit',
  plugins: [
    FontColorPlugin,
    BackgroundColorPlugin,
    FontSizePlugin,
    HighlightPlugin,
    TextAlignPlugin,
    LineHeightPlugin,
  ],
})
