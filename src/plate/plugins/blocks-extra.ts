import { h, type FunctionalComponent } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { Editor, Element, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor, PlateElementProps, PlatePlugin } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'

const CALLOUT_ICONS = ['💡', '📌', '⚠️', '✅', '🚀', '🔥']

function getBlockEntry(editor: PlateEditor) {
  const { selection } = editor
  if (!selection) return undefined

  return Editor.above(editor as any, {
    at: selection,
    match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
  }) as [any, number[]] | undefined
}

export const CalloutElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  const cycleIcon = () => {
    if (!props.path) return
    const index = CALLOUT_ICONS.indexOf(element.icon)
    const next = CALLOUT_ICONS[(index + 1) % CALLOUT_ICONS.length]
    Transforms.setNodes(props.editor as any, { icon: next }, { at: props.path })
  }

  return h(
    'div',
    {
      ...attributes,
      class: ['callout', attributes.class],
      style: mergeStyle(attributes.style, {
        backgroundColor: element.backgroundColor ?? 'oklch(0.97 0 0)',
      }),
    },
    [
      h(
        'button',
        {
          contentEditable: false,
          class: 'callout-icon',
          type: 'button',
          onMousedown: (event: MouseEvent) => event.preventDefault(),
          onClick: cycleIcon,
        },
        element.icon ?? '💡',
      ),
      h('div', { class: 'callout-content' }, slots.default?.()),
    ],
  )
}

export const ToggleElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}
  const open = element.open !== false

  const toggle = () => {
    if (!props.path) return
    Transforms.setNodes(props.editor as any, { open: !open }, { at: props.path })
  }

  return h(
    'div',
    {
      ...attributes,
      class: ['toggle-block', attributes.class],
    },
    [
      h(
        'button',
        {
          contentEditable: false,
          class: 'toggle-button',
          type: 'button',
          onMousedown: (event: MouseEvent) => event.preventDefault(),
          onClick: toggle,
        },
        h(ChevronRight, {
          class: 'toggle-chevron',
          style: { transform: open ? 'rotate(90deg)' : 'rotate(0deg)' },
        }),
      ),
      h(
        'div',
        { class: 'toggle-content', style: open ? undefined : { display: 'none' } },
        slots.default?.(),
      ),
    ],
  )
}

export const ColumnGroupElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const attributes = props.attributes ?? {}
  return h(
    'div',
    {
      ...attributes,
      class: ['column-group', attributes.class],
    },
    slots.default?.(),
  )
}

export const ColumnElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const attributes = props.attributes ?? {}
  return h(
    'div',
    {
      ...attributes,
      class: ['column-item', attributes.class],
    },
    slots.default?.(),
  )
}

export const CalloutPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.callout,
  node: { isElement: true, type: KEYS.callout },
  render: { node: CalloutElement },
}).extendTransforms(({ editor }) => ({
  insert: () => {
    const entry = getBlockEntry(editor)
    if (!entry) return false
    const [, path] = entry
    Transforms.setNodes(
      editor as any,
      { type: KEYS.callout, icon: '💡' },
      { at: path },
    )
    return true
  },
})) as PlatePlugin

export const TogglePlugin: PlatePlugin = createPlatePlugin({
  key: 'toggleNode',
  node: { isElement: true, type: KEYS.toggle },
  render: { node: ToggleElement },
}).extendTransforms(({ editor }) => ({
  insert: () => {
    const entry = getBlockEntry(editor)
    if (!entry) return false
    const [, path] = entry
    Transforms.setNodes(
      editor as any,
      { type: KEYS.toggle, open: true },
      { at: path },
    )
    return true
  },
})) as PlatePlugin

export const ColumnPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.column,
  node: { isElement: true, type: KEYS.column },
  render: { node: ColumnElement },
})

export const ColumnGroupPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.columnGroup,
  node: { isElement: true, type: KEYS.columnGroup },
  render: { node: ColumnGroupElement },
}).extendTransforms(({ editor }) => ({
  insert: () => {
    const entry = getBlockEntry(editor)
    if (!entry) return false
    const [, path] = entry
    const text = Editor.string(editor as any, path)

    Transforms.removeNodes(editor as any, { at: path })
    Transforms.insertNodes(
      editor as any,
      {
        type: KEYS.columnGroup,
        children: [
          {
            type: KEYS.column,
            children: [{ type: KEYS.p, children: [{ text }] }],
          },
          {
            type: KEYS.column,
            children: [{ type: KEYS.p, children: [{ text: '' }] }],
          },
        ],
      } as any,
      { at: path },
    )

    editor.tf.focus?.()
    return true
  },
})) as PlatePlugin

export const BlockExtrasKit = createPlatePlugin({
  key: 'blockExtrasKit',
  plugins: [
    CalloutPlugin,
    TogglePlugin,
    ColumnGroupPlugin,
    ColumnPlugin,
  ],
})

export { getBlockEntry as getExtraBlockEntry }
