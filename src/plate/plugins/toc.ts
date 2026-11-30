import { defineComponent, h, type PropType } from 'vue'
import { Node } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import { useEditorState } from '../core/hooks'
import type { PlateEditor } from '../core/types'
import { KEYS } from './keys'

interface TocHeading {
  node: any
  text: string
  level: number
  key: string
}

function collectHeadings(editor: PlateEditor): TocHeading[] {
  const headings: TocHeading[] = []

  for (const [node, path] of Node.elements(editor as any)) {
    const type = (node as any).type
    if (typeof type !== 'string' || !/^h[1-6]$/.test(type)) continue

    headings.push({
      node,
      text: Node.string(node as any),
      level: Number(type.slice(1)),
      key: path.join('-'),
    })
  }

  return headings
}

const sameHeadings = (a: TocHeading[], b: TocHeading[]) =>
  a.length === b.length &&
  a.every(
    (heading, index) =>
      heading.key === b[index].key &&
      heading.text === b[index].text &&
      heading.level === b[index].level,
  )

/**
 * Table of contents. It follows the document (headings added, renamed or
 * removed update the list) and scrolls to the heading element on click.
 */
export const TocElement = defineComponent({
  name: 'TocElement',
  props: {
    editor: { type: Object as PropType<PlateEditor>, required: true },
    attributes: { type: Object, default: () => ({}) },
    plugin: { type: Object, default: undefined },
    element: { type: Object, default: undefined },
    path: { type: Array, default: undefined },
  },
  setup(props, { slots }) {
    const headings = useEditorState((editor) => collectHeadings(editor), sameHeadings)

    return () => {
      const attributes = (props.attributes ?? {}) as Record<string, any>

      return h(
        'nav',
        {
          ...attributes,
          class: ['toc', attributes.class],
          contentEditable: false,
        },
        [
          headings.value.length
            ? h(
                'ul',
                { style: { margin: 0, padding: 0, listStyle: 'none' } },
                headings.value.map((heading) =>
                  h(
                    'li',
                    {
                      key: heading.key,
                      style: {
                        marginLeft: `${(heading.level - 1) * 12}px`,
                        fontSize: '14px',
                        lineHeight: '1.8',
                      },
                    },
                    h(
                      'a',
                      {
                        href: '#',
                        onClick: (event: MouseEvent) => {
                          event.preventDefault()
                          props.editor.api.scrollToNode(heading.node)
                        },
                      },
                      heading.text || 'Untitled',
                    ),
                  ),
                ),
              )
            : h('div', { class: 'toc-empty' }, 'Add headings to build the table of contents.'),
          slots.default?.(),
        ],
      )
    }
  },
})

export const TocPlugin = createPlatePlugin({
  key: KEYS.toc,
  node: { isElement: true, isVoid: true, type: KEYS.toc },
  render: { node: TocElement },
})
