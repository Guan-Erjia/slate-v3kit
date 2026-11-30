import { h, type FunctionalComponent } from 'vue'
import { Editor, Element, Range, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor, PlateElementProps, PlatePlugin } from '../core/types'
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

function getLinkEntry(editor: PlateEditor) {
  return Editor.above(editor as any, {
    match: (node: any) => Element.isElement(node) && (node as any).type === KEYS.link,
  }) as [any, number[]] | undefined
}

function isLinkActive(editor: PlateEditor) {
  return !!getLinkEntry(editor)
}

function getLinkUrl(editor: PlateEditor) {
  return getLinkEntry(editor)?.[0]?.url ?? ''
}

function insertLink(editor: PlateEditor, url: string) {
  const { selection } = editor
  if (!selection) return

  const existing = getLinkEntry(editor)

  if (existing) {
    Transforms.setNodes(
      editor as any,
      { url },
      { match: (node: any) => Element.isElement(node) && (node as any).type === KEYS.link },
    )
    return
  }

  const linkNode = { type: KEYS.link, url, children: [] } as any

  if (Range.isCollapsed(selection)) {
    Transforms.insertNodes(editor as any, {
      ...linkNode,
      children: [{ text: url }],
    })
  } else {
    Transforms.wrapNodes(editor as any, linkNode, { split: true })
  }

  Transforms.collapse(editor as any, { edge: 'end' })
}

function removeLink(editor: PlateEditor) {
  Transforms.unwrapNodes(editor as any, {
    match: (node: any) => Element.isElement(node) && (node as any).type === KEYS.link,
  })
}

export const LinkPlugin: PlatePlugin = createPlatePlugin({
  key: 'link',
  node: { isElement: true, isInline: true, type: KEYS.link },
  render: {
    node: LinkElement,
    getProps: ({ element }) => ({ href: element.url }),
  },
})
  .extendApi(({ editor }) => ({
    link: {
      isActive: () => isLinkActive(editor),
      getUrl: () => getLinkUrl(editor),
    },
  }))
  .extendTransforms(({ editor }) => ({
    insert: (url: string) => insertLink(editor, url),
    remove: () => removeLink(editor),
  })) as PlatePlugin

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

function insertMention(editor: PlateEditor, value: string) {
  if (!editor.selection) return

  Transforms.insertNodes(editor as any, {
    type: KEYS.mention,
    value,
    children: [{ text: '' }],
  })
  Transforms.insertText(editor as any, ' ')
  Transforms.collapse(editor as any, { edge: 'end' })
}

export const MentionPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.mention,
  node: { isElement: true, isInline: true, isVoid: true, type: KEYS.mention },
  /** Override with `MentionPlugin.configure({ options: { users: [...] } })`. */
  options: { users: ['Alice', 'Bob', 'Charlie'] as string[] },
  render: { node: MentionElement },
}).extendTransforms(({ editor }) => ({
  insert: (value: string) => insertMention(editor, value),
})) as PlatePlugin

export const InlineKit = createPlatePlugin({
  key: 'inlineKit',
  plugins: [LinkPlugin, MentionPlugin],
})
