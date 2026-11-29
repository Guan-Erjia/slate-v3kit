import { h, type FunctionalComponent } from 'vue'
import { Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps, PlatePlugin } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'

function createMark(
  key: string,
  tag: keyof HTMLElementTagNameMap,
  shortcut?: string,
): PlatePlugin {
  return createPlatePlugin({
    key,
    node: { isLeaf: true, type: key },
    render: { as: tag },
    ...(shortcut
      ? {
          shortcuts: {
            toggle: { keys: [shortcut] },
          },
        }
      : {}),
  }).extendTransforms(({ editor, type }) => ({
    toggle: () => editor.tf.toggleMark(type),
  })) as PlatePlugin
}

export const BoldPlugin = createMark(KEYS.bold, 'strong', 'Mod+b')
export const ItalicPlugin = createMark(KEYS.italic, 'em', 'Mod+i')
export const UnderlinePlugin = createMark(KEYS.underline, 'u', 'Mod+u')
export const StrikethroughPlugin = createMark(KEYS.strikethrough, 's', 'Mod+Shift+x')
export const CodePlugin = createMark(KEYS.code, 'code', 'Mod+e')
export const KbdPlugin = createMark(KEYS.kbd, 'kbd')
export const SubscriptPlugin = createMark(KEYS.subscript, 'sub')
export const SuperscriptPlugin = createMark(KEYS.superscript, 'sup')

export const BasicMarksPlugin = createPlatePlugin({
  key: 'basicMarks',
  plugins: [
    BoldPlugin,
    ItalicPlugin,
    UnderlinePlugin,
    StrikethroughPlugin,
    CodePlugin,
    KbdPlugin,
    SubscriptPlugin,
    SuperscriptPlugin,
  ],
})

export const ParagraphElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}
  const style: Record<string, any> = {}
  const isTodo = element.listStyleType === 'todo'

  if (element.indent) {
    style.marginLeft = `${element.indent * 24}px`
  }

  if (element.listStyleType && !isTodo) {
    style.display = 'list-item'
    style.listStyleType = element.listStyleType
    style.marginLeft = `${(element.indent ?? 0) * 24 + 8}px`
  }

  if (isTodo) {
    style.display = 'flex'
    style.alignItems = 'flex-start'
    style.gap = '8px'
    style.listStyleType = 'none'
    style.marginLeft = `${(element.indent ?? 0) * 24 + 4}px`
  }

  if (element.align) {
    style.textAlign = element.align
  } else if (element.attributes?.align) {
    style.textAlign = element.attributes.align
  }

  if (element.lineHeight) {
    style.lineHeight = element.lineHeight
  }

  const content = isTodo
    ? [
        h('input', {
          type: 'checkbox',
          checked: !!element.checked,
          contentEditable: false,
          style: { marginTop: '6px', cursor: 'pointer' },
          onChange: () => {
            if (!props.path) return
            Transforms.setNodes(
              props.editor as any,
              { checked: !element.checked },
              { at: props.path },
            )
          },
        }),
        h('div', { style: { flex: '1 1 auto' } }, slots.default?.()),
      ]
    : slots.default?.()

  return h(
    'div',
    {
      ...attributes,
      class: ['paragraph', attributes.class],
      style: mergeStyle(attributes.style, style),
    },
    content,
  )
}

export const ParagraphPlugin = createPlatePlugin({
  key: KEYS.p,
  node: { isElement: true, type: KEYS.p },
  render: { node: ParagraphElement },
})

export function createHeadingPlugin(level: 1 | 2 | 3 | 4 | 5 | 6): PlatePlugin {
  const key = `h${level}`

  return createPlatePlugin({
    key,
    node: { isElement: true, type: key },
    render: { as: key as keyof HTMLElementTagNameMap },
  }).extendTransforms(({ editor, type }) => ({
    toggle: () => editor.tf.toggleBlock(type),
  })) as PlatePlugin
}

export const H1Plugin = createHeadingPlugin(1)
export const H2Plugin = createHeadingPlugin(2)
export const H3Plugin = createHeadingPlugin(3)
export const H4Plugin = createHeadingPlugin(4)
export const H5Plugin = createHeadingPlugin(5)
export const H6Plugin = createHeadingPlugin(6)

export const HeadingPlugin = createPlatePlugin({
  key: KEYS.heading,
  plugins: [H1Plugin, H2Plugin, H3Plugin, H4Plugin, H5Plugin, H6Plugin],
})

export const BlockquotePlugin = createPlatePlugin({
  key: KEYS.blockquote,
  node: { isElement: true, type: KEYS.blockquote },
  render: { as: 'blockquote' },
}).extendTransforms(({ editor, type }) => ({
  toggle: () => editor.tf.toggleBlock(type),
})) as PlatePlugin

export const BasicBlocksPlugin = createPlatePlugin({
  key: 'basicBlocks',
  plugins: [ParagraphPlugin, BlockquotePlugin, HeadingPlugin],
})
