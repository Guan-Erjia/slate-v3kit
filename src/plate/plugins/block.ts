import { h, type FunctionalComponent } from 'vue'
import { Editor, Element, Node, Path, Transforms } from 'slate'
import { ElMessage } from 'element-plus'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps, PlatePlugin } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'

const CODE_LANGUAGES = [
  'plaintext',
  'javascript',
  'typescript',
  'html',
  'css',
  'json',
  'bash',
  'python',
  'java',
  'sql',
  'markdown',
]

export const CodeBlockElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const attributes = props.attributes ?? {}
  const element = props.element as any
  const language = element.lang ?? 'plaintext'

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(Node.string(element))
      ElMessage.success('Copied')
    } catch {
      ElMessage.error('Copy failed')
    }
  }

  const changeLanguage = (event: Event) => {
    if (!props.path) return
    Transforms.setNodes(
      props.editor as any,
      { lang: (event.target as HTMLSelectElement).value },
      { at: props.path },
    )
  }

  return h(
    'div',
    {
      ...attributes,
      class: ['code-block', attributes.class],
      style: mergeStyle(attributes.style),
    },
    [
      h('div', { class: 'code-block-header', contentEditable: false }, [
        h(
          'select',
          {
            class: 'code-language',
            value: language,
            onChange: changeLanguage,
          },
          CODE_LANGUAGES.map((value) =>
            h('option', { value, selected: value === language }, value),
          ),
        ),
        h('button', { class: 'code-copy', type: 'button', onClick: copyCode }, 'Copy'),
      ]),
      h('pre', null, h('code', null, slots.default?.())),
    ],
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
