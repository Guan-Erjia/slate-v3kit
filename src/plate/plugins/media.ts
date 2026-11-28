import { h, type FunctionalComponent } from 'vue'
import { Node } from 'slate'
import { ElIcon } from 'element-plus'
import { Files } from '@element-plus/icons-vue'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'

export const ImageElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}
  const caption = Array.isArray(element.caption)
    ? element.caption.map((node: any) => Node.string(node)).filter(Boolean).join(' ')
    : ''

  return h(
    'figure',
    {
      ...attributes,
      style: mergeStyle(attributes.style, {
        margin: '10px 0',
        textAlign: element.attributes?.align ?? 'left',
      }),
    },
    [
      h('img', {
        src: element.url,
        alt: element.alt ?? '',
        style: {
          maxWidth: '100%',
          width: element.width ?? '100%',
          borderRadius: '4px',
        },
      }),
      caption ? h('figcaption', { style: { fontSize: '13px', color: 'var(--muted-foreground)', marginTop: '6px' } }, caption) : null,
      slots.default?.(),
    ],
  )
}

export const FileElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  return h(
    'a',
    {
      ...attributes,
      href: element.url,
      target: '_blank',
      rel: 'noreferrer',
      contentEditable: false,
      class: ['file', attributes.class],
    },
    [
      h(ElIcon, { size: 20 }, () => h(Files)),
      h('span', element.name ?? 'file'),
      slots.default?.(),
    ],
  )
}

export const AudioElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  return h(
    'audio',
    {
      ...attributes,
      controls: true,
      src: element.url,
      class: ['audio', attributes.class],
    },
    slots.default?.(),
  )
}

export const ImagePlugin = createPlatePlugin({
  key: KEYS.image,
  node: { isElement: true, isVoid: true, type: KEYS.image },
  render: { node: ImageElement },
})

export const FilePlugin = createPlatePlugin({
  key: KEYS.file,
  node: { isElement: true, isVoid: true, type: KEYS.file },
  render: { node: FileElement },
})

export const AudioPlugin = createPlatePlugin({
  key: KEYS.audio,
  node: { isElement: true, isVoid: true, type: KEYS.audio },
  render: { node: AudioElement },
})

export const MediaKit = createPlatePlugin({
  key: 'mediaKit',
  plugins: [ImagePlugin, FilePlugin, AudioPlugin],
})
