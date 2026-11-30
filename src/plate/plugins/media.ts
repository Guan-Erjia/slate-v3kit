import { h, type FunctionalComponent } from 'vue'
import { Node, Transforms } from 'slate'
import { ElIcon } from 'element-plus'
import { Files } from '@element-plus/icons-vue'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps, PlatePlugin } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'
import { UploadPlugin } from './upload'

export type MediaKind = 'img' | 'video' | 'audio' | 'file'

export const ImageElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}
  const caption = Array.isArray(element.caption)
    ? element.caption.map((node: any) => Node.string(node)).filter(Boolean).join(' ')
    : ''

  let figureEl: HTMLElement | null = null
  let imgEl: HTMLImageElement | null = null

  const originalRef = attributes.ref
  const setFigureRef = (el: any) => {
    figureEl = el instanceof HTMLElement ? el : null
    if (typeof originalRef === 'function') {
      originalRef(el)
    } else if (originalRef && typeof originalRef === 'object') {
      originalRef.value = el
    }
  }

  const updateCaption = (event: Event) => {
    if (!props.path) return
    Transforms.setNodes(
      props.editor as any,
      {
        caption: [
          {
            type: KEYS.p,
            children: [{ text: (event.target as HTMLInputElement).value }],
          },
        ],
      },
      { at: props.path },
    )
  }

  const startResize = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (!props.path) return

    const startX = event.clientX
    const startWidth = Number.parseFloat(element.width ?? '100') || 100
    const containerWidth = figureEl?.parentElement?.clientWidth || 1
    let nextWidth = startWidth

    const onMove = (moveEvent: MouseEvent) => {
      nextWidth = Math.min(
        100,
        Math.max(25, startWidth + ((moveEvent.clientX - startX) / containerWidth) * 100),
      )
      if (imgEl) imgEl.style.width = `${nextWidth}%`
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      Transforms.setNodes(
        props.editor as any,
        { width: `${Math.round(nextWidth)}%` },
        { at: props.path! },
      )
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return h(
    'figure',
    {
      ...attributes,
      ref: setFigureRef,
      class: ['image-block', attributes.class],
      style: mergeStyle(attributes.style, {
        margin: '10px 0',
        textAlign: element.attributes?.align ?? 'left',
      }),
    },
    [
      h('div', { class: 'image-wrapper' }, [
        h('img', {
          ref: (el: any) => {
            imgEl = el instanceof HTMLImageElement ? el : null
          },
          src: element.url,
          alt: element.alt ?? '',
          style: {
            maxWidth: '100%',
            width: element.width ?? '100%',
            borderRadius: '4px',
          },
        }),
        h('span', {
          class: 'image-resize-handle',
          contentEditable: false,
          onMousedown: startResize,
        }),
      ]),
      h('input', {
        class: 'media-caption',
        value: caption,
        placeholder: 'Write a caption...',
        contentEditable: false,
        onChange: updateCaption,
      }),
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

export const VideoElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const element = props.element as any
  const attributes = props.attributes ?? {}

  return h(
    'div',
    {
      ...attributes,
      class: ['video-block', attributes.class],
    },
    [
      h('video', {
        controls: true,
        src: element.url,
        contentEditable: false,
        style: { width: element.width ?? '100%', maxWidth: '100%', borderRadius: '4px' },
      }),
      slots.default?.(),
    ],
  )
}

const voidChildren = () => [{ text: '' }]

export const ImagePlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.image,
  node: { isElement: true, isVoid: true, type: KEYS.image },
  render: { node: ImageElement },
}).extendTransforms(({ editor }) => ({
  insert: (url: string, extra: Record<string, any> = {}) =>
    editor.tf.insertBlock({
      type: KEYS.image,
      url,
      width: '100%',
      ...extra,
      children: voidChildren(),
    }),
})) as PlatePlugin

export const FilePlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.file,
  node: { isElement: true, isVoid: true, type: KEYS.file },
  render: { node: FileElement },
}).extendTransforms(({ editor }) => ({
  insert: (url: string, name = 'file', extra: Record<string, any> = {}) =>
    editor.tf.insertBlock({ type: KEYS.file, url, name, ...extra, children: voidChildren() }),
})) as PlatePlugin

export const AudioPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.audio,
  node: { isElement: true, isVoid: true, type: KEYS.audio },
  render: { node: AudioElement },
}).extendTransforms(({ editor }) => ({
  insert: (url: string, extra: Record<string, any> = {}) =>
    editor.tf.insertBlock({ type: KEYS.audio, url, ...extra, children: voidChildren() }),
})) as PlatePlugin

export const VideoPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.video,
  node: { isElement: true, isVoid: true, type: KEYS.video },
  render: { node: VideoElement },
}).extendTransforms(({ editor }) => ({
  insert: (url: string, extra: Record<string, any> = {}) =>
    editor.tf.insertBlock({ type: KEYS.video, url, width: '100%', ...extra, children: voidChildren() }),
})) as PlatePlugin

function nameFromUrl(url: string) {
  try {
    const last = new URL(url, typeof window !== 'undefined' ? window.location.href : 'http://localhost').pathname.split('/').filter(Boolean).pop()
    return last ? decodeURIComponent(last) : 'file'
  } catch {
    return 'file'
  }
}

/** Accepted file types per media kind (used by file pickers). */
export const MEDIA_ACCEPT: Record<MediaKind, string> = {
  img: 'image/*',
  video: 'video/*',
  audio: 'audio/*',
  file: '*/*',
}

/**
 * Insert helpers shared by the toolbar, slash menu and import code:
 * `editor.tf.media.insertFromUrl(kind, url)` and
 * `await editor.tf.media.insertFromFile(kind, file)` (uses the upload plugin).
 */
export const MediaPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.media,
  dependencies: [KEYS.upload],
}).extendTransforms(({ editor }) => {
  const insertFromUrl = (kind: MediaKind, url: string, name?: string) => {
    const tf = editor.tf as any
    switch (kind) {
      case 'img':
        return tf.img.insert(url)
      case 'video':
        return tf.video.insert(url)
      case 'audio':
        return tf.audio.insert(url)
      default:
        return tf.file.insert(url, name ?? nameFromUrl(url))
    }
  }

  return {
    media: {
      insertFromUrl,
      insertFromFile: async (kind: MediaKind, file: File) => {
        const result = await (editor.api as any).upload.file(file)
        return insertFromUrl(kind, result.url, result.name)
      },
    },
  }
}) as PlatePlugin

export const MediaKit = createPlatePlugin({
  key: 'mediaKit',
  plugins: [UploadPlugin, ImagePlugin, FilePlugin, AudioPlugin, VideoPlugin, MediaPlugin],
})
