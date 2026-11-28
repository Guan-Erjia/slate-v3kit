import { h, type FunctionalComponent } from 'vue'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps, PlatePlugin } from '../core/types'
import { KEYS } from './keys'

export const LinkElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  return h(
    'a',
    {
      ...attributes,
      href: element.url,
      target: element.target,
      rel: element.target === '_blank' ? 'noreferrer' : undefined,
      class: ['link', attributes.class],
    },
    slots.default?.(),
  )
}

export const LinkPlugin = createPlatePlugin({
  key: KEYS.link,
  node: { isElement: true, isInline: true, type: KEYS.link },
  render: {
    node: LinkElement,
    getProps: ({ element }) => ({ href: element.url }),
  },
})

export const MentionElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  return h(
    'span',
    {
      ...attributes,
      contentEditable: false,
      class: ['mention', attributes.class],
    },
    [element.value ?? element.name ?? '', slots.default?.()],
  )
}

export const MentionPlugin = createPlatePlugin({
  key: KEYS.mention,
  node: { isElement: true, isInline: true, isVoid: true, type: KEYS.mention },
  render: { node: MentionElement },
})

export const InlineKit = createPlatePlugin({
  key: 'inlineKit',
  plugins: [LinkPlugin, MentionPlugin],
})

export type { PlatePlugin }
