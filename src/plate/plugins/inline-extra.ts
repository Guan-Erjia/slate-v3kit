import { h, type FunctionalComponent } from 'vue'
import { renderToString } from 'katex'
import { ElMessageBox } from 'element-plus'
import { Editor, Element, Path, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps, PlatePlugin } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'

function updateNode(editor: any, path: number[] | undefined, props: any) {
  if (!path) return
  Transforms.setNodes(editor, props, { at: path })
}

export const DateElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  return h(
    'span',
    {
      ...attributes,
      contentEditable: false,
      class: ['date-node', attributes.class],
    },
    [
      h('input', {
        type: 'date',
        class: 'date-input',
        value: element.date ?? '',
        onChange: (event: Event) => {
          updateNode(props.editor, props.path, {
            date: (event.target as HTMLInputElement).value,
          })
        },
      }),
      h('span', { style: { display: 'none' } }, slots.default?.()),
    ],
  )
}

export const DatePlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.date,
  node: { isElement: true, isInline: true, isVoid: true, type: KEYS.date },
  render: { node: DateElement },
}).extendTransforms(({ editor }) => ({
  insert: (value?: string) => {
    if (!editor.selection) return false
    const date = value ?? new Date().toISOString().slice(0, 10)
    Transforms.insertNodes(editor as any, {
      type: KEYS.date,
      date,
      children: [{ text: '' }],
    })
    Transforms.insertText(editor as any, ' ')
    return true
  },
})) as PlatePlugin

function renderTex(expression: string, displayMode: boolean) {
  try {
    return renderToString(expression || '', {
      displayMode,
      throwOnError: false,
    })
  } catch {
    return ''
  }
}

async function editEquation(props: PlateElementProps) {
  const element = props.element as any

  try {
    const { value } = await ElMessageBox.prompt('TeX expression', 'Equation', {
      confirmButtonText: 'Apply',
      cancelButtonText: 'Cancel',
      inputType: 'textarea',
      inputValue: element.texExpression ?? '',
    })

    updateNode(props.editor, props.path, { texExpression: value })
  } catch {
    // cancelled
  }
}

export const EquationElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}
  const html = renderTex(element.texExpression ?? '', true)

  return h(
    'div',
    {
      ...attributes,
      contentEditable: false,
      class: ['equation-block', attributes.class],
      onClick: () => editEquation(props),
    },
    [
      html
        ? h('div', { innerHTML: html })
        : h('span', { class: 'equation-placeholder' }, 'Add a TeX equation'),
      h('span', { style: { display: 'none' } }, slots.default?.()),
    ],
  )
}

export const InlineEquationElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}
  const html = renderTex(element.texExpression ?? '', false)

  return h(
    'span',
    {
      ...attributes,
      contentEditable: false,
      class: ['inline-equation', attributes.class],
      onClick: () => editEquation(props),
    },
    [
      html
        ? h('span', { innerHTML: html })
        : h('span', { class: 'equation-placeholder' }, 'TeX'),
      h('span', { style: { display: 'none' } }, slots.default?.()),
    ],
  )
}

export const EquationPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.equation,
  node: { isElement: true, isVoid: true, type: KEYS.equation },
  render: { node: EquationElement },
}).extendTransforms(({ editor }) => ({
  insert: () => {
    if (!editor.selection) return false
    const path = getBlockPath(editor)
    if (!path) return false

    Transforms.insertNodes(
      editor as any,
      {
        type: KEYS.equation,
        texExpression: 'E = mc^2',
        children: [{ text: '' }],
      } as any,
      { at: Path.next(path as any) },
    )
    return true
  },
})) as PlatePlugin

export const InlineEquationPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.inlineEquation,
  node: { isElement: true, isInline: true, isVoid: true, type: KEYS.inlineEquation },
  render: { node: InlineEquationElement },
}).extendTransforms(({ editor }) => ({
  insert: () => {
    if (!editor.selection) return false
    Transforms.insertNodes(editor as any, {
      type: KEYS.inlineEquation,
      texExpression: 'a^2 + b^2 = c^2',
      children: [{ text: '' }],
    })
    Transforms.insertText(editor as any, ' ')
    return true
  },
})) as PlatePlugin

function getBlockPath(editor: any): number[] | undefined {
  const { selection } = editor
  if (!selection) return undefined

  const entry = Editor.above(editor as any, {
    at: selection,
    match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
  })

  return entry?.[1]
}

export const FootnoteReferenceElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  const jump = () => {
    const target = document.querySelector(`[data-footnote-id="${element.id}"]`)
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return h(
    'sup',
    {
      ...attributes,
      contentEditable: false,
      class: ['footnote-ref', attributes.class],
      onClick: jump,
    },
    [
      `[${element.index}]`,
      h('span', { style: { display: 'none' } }, slots.default?.()),
    ],
  )
}

export const FootnoteDefinitionElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  return h(
    'div',
    {
      ...attributes,
      'data-footnote-id': element.id,
      class: ['footnote-definition', attributes.class],
      style: mergeStyle(attributes.style),
    },
    [
      h('span', { contentEditable: false, class: 'footnote-index' }, `${element.index}.`),
      h('div', { class: 'footnote-content' }, slots.default?.()),
    ],
  )
}

export const FootnoteReferencePlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.footnote,
  node: { isElement: true, isInline: true, isVoid: true, type: KEYS.footnote },
  render: { node: FootnoteReferenceElement },
}).extendTransforms(({ editor }) => ({
  insert: () => {
    if (!editor.selection) return false

    const index =
      (editor.children as any[]).filter((node) => node.type === KEYS.footnoteDefinition)
        .length + 1
    const id = `fn-${Date.now()}-${index}`

    Transforms.insertNodes(editor as any, {
      type: KEYS.footnote,
      id,
      index,
      children: [{ text: '' }],
    })
    Transforms.insertText(editor as any, ' ')
    Transforms.insertNodes(
      editor as any,
      {
        type: KEYS.footnoteDefinition,
        id,
        index,
        children: [{ type: KEYS.p, children: [{ text: '' }] }],
      } as any,
      { at: [editor.children.length] },
    )
    return true
  },
})) as PlatePlugin

export const FootnoteDefinitionPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.footnoteDefinition,
  node: { isElement: true, type: KEYS.footnoteDefinition },
  render: { node: FootnoteDefinitionElement },
})

export const InlineExtrasKit = createPlatePlugin({
  key: 'inlineExtrasKit',
  plugins: [
    DatePlugin,
    EquationPlugin,
    InlineEquationPlugin,
    FootnoteReferencePlugin,
    FootnoteDefinitionPlugin,
  ],
})
