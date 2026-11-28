import { h, type FunctionalComponent } from 'vue'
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
      style: mergeStyle(attributes.style, {
        padding: '12px 16px',
        borderRadius: '6px',
        background: 'rgb(244, 244, 245)',
        overflowX: 'auto',
        fontFamily: 'monospace',
        fontSize: '14px',
        lineHeight: '1.6',
      }),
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
      style: mergeStyle(attributes.style, { minHeight: '1.6em' }),
    },
    slots.default?.(),
  )
}

export const CodeBlockPlugin = createPlatePlugin({
  key: KEYS.codeBlock,
  node: { isElement: true, type: KEYS.codeBlock },
  render: { node: CodeBlockElement },
})

export const CodeLinePlugin = createPlatePlugin({
  key: KEYS.codeLine,
  node: { isElement: true, type: KEYS.codeLine },
  render: { node: CodeLineElement },
})

export const CodeBlockKit = createPlatePlugin({
  key: 'codeBlockKit',
  plugins: [CodeBlockPlugin, CodeLinePlugin],
})

export const HorizontalRulePlugin: PlatePlugin = createPlatePlugin({
  key: 'hr',
  node: { isElement: true, isVoid: true, type: 'hr' },
  render: { as: 'hr' },
})
