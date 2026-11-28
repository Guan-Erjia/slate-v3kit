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
