import { h, type FunctionalComponent } from 'vue'
import { Node } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateElementProps } from '../core/types'
import { KEYS } from './keys'

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-|-$/g, '')
}

export const TocElement: FunctionalComponent<PlateElementProps> = (props, { slots }) => {
  const { editor, attributes } = props
  const headings: Array<{ text: string; level: number; path: number[] }> = []

  for (const [node, path] of Node.elements(editor as any, {
    pass: ([candidate]: any[]) =>
      typeof (candidate as any).type === 'string' && /^h[1-6]$/.test((candidate as any).type),
  })) {
    headings.push({
      text: Node.string(node as any),
      level: Number((node as any).type.slice(1)),
      path,
    })
  }

  return h(
    'nav',
    {
      ...attributes,
      class: ['toc', (attributes ?? {}).class],
      contentEditable: false,
    },
    [
      h(
        'ul',
        { style: { margin: 0, padding: 0, listStyle: 'none' } },
        headings.map((heading) =>
          h(
            'li',
            {
              key: heading.path.join('-'),
              style: { marginLeft: `${(heading.level - 1) * 12}px`, fontSize: '14px', lineHeight: '1.8' },
            },
            h('a', { href: `#${slugify(heading.text)}` }, heading.text),
          ),
        ),
      ),
      slots.default?.(),
    ],
  )
}

export const TocPlugin = createPlatePlugin({
  key: KEYS.toc,
  node: { isElement: true, isVoid: true, type: KEYS.toc },
  render: { node: TocElement },
})
