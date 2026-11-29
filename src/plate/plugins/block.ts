import { h, type FunctionalComponent } from 'vue'
import { Editor, Element, Path, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps, PlatePlugin } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'

export const CodeBlockElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const attributes = props.attributes ?? {}

  return h(
    'pre',
    {
      ...attributes,
      class: ['code-block', attributes.class],
      style: mergeStyle(attributes.style),
    },
    h('code', null, slots.default?.()),
  )
}

export const CodeLineElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const attributes = props.attributes ?? {}

  return h(
    'div',
    {
      ...attributes,
      style: mergeStyle(attributes.style, { minHeight: '1.5em' }),
    },
    slots.default?.(),
  )
}

export const CodeBlockPlugin = createPlatePlugin({
  key: KEYS.codeBlock,
  node: { isElement: true, type: KEYS.codeBlock },
  render: { node: CodeBlockElement },
}).extendTransforms(({ editor }) => ({
  insert: () => {
    const { selection } = editor
    if (!selection) return false

    const entry = Editor.above(editor as any, {
      at: selection,
      match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
    }) as [any, number[]] | undefined

    if (!entry) return false

    const [, path] = entry
    const text = Editor.string(editor as any, path)

    Transforms.removeNodes(editor as any, { at: path })
    Transforms.insertNodes(
      editor as any,
      {
        type: KEYS.codeBlock,
        children: [{ type: KEYS.codeLine, children: [{ text }] }],
      } as any,
      { at: path, select: true },
    )

    return true
  },
})) as PlatePlugin

export const CodeLinePlugin = createPlatePlugin({
  key: KEYS.codeLine,
  node: { isElement: true, type: KEYS.codeLine },
  render: { node: CodeLineElement },
})

export const CodeBlockKit = createPlatePlugin({
  key: 'codeBlockKit',
  plugins: [CodeBlockPlugin, CodeLinePlugin],
})

export const HrElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const attributes = props.attributes ?? {}

  return h(
    'div',
    {
      ...attributes,
      class: ['hr-block', attributes.class],
    },
    [
      h('hr', { contentEditable: false }),
      h('span', { style: { display: 'none' } }, slots.default?.()),
    ],
  )
}

export const HorizontalRulePlugin: PlatePlugin = createPlatePlugin({
  key: 'hr',
  node: { isElement: true, isVoid: true, type: 'hr' },
  render: { node: HrElement },
}).extendTransforms(({ editor }) => ({
  insert: () => {
    const { selection } = editor
    if (!selection) return false

    const entry = Editor.above(editor as any, {
      at: selection,
      match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
    }) as [any, number[]] | undefined

    if (!entry) return false

    Transforms.insertNodes(
      editor as any,
      { type: 'hr', children: [{ text: '' }] } as any,
      { at: Path.next(entry[1] as any) },
    )
    return true
  },
})) as PlatePlugin
