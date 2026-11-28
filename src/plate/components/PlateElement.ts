import { defineComponent, Fragment, h, type PropType } from 'vue'
import type { AnyObject, PlateEditor, PlatePlugin } from '../core/types'

/**
 * Base element component matching Plate's `<PlateElement>`: merges injected
 * node props with the Slate attributes and renders a configurable tag.
 */
export const PlateElement = defineComponent({
  name: 'PlateElement',
  props: {
    as: { type: String, default: 'div' },
    editor: { type: Object as PropType<PlateEditor>, required: true },
    plugin: { type: Object as PropType<PlatePlugin>, required: true },
    element: { type: Object, required: true },
    attributes: { type: Object, default: () => ({}) },
    path: { type: Array as PropType<number[]>, default: undefined },
    className: { type: [String, Array, Object], default: undefined },
    style: { type: [String, Array, Object], default: undefined },
    insetProp: { type: Boolean, default: undefined },
  },
  setup(props, { slots }) {
    return () => {
      const attributes = (props.attributes ?? {}) as AnyObject
      const inset = props.insetProp

      const attrs = {
        ...attributes,
        class: [attributes.class, props.className],
        style: [attributes.style, props.style],
      }

      if (inset) {
        return h(Fragment, null, [
          h('span', { style: { fontSize: 0, lineHeight: 0 }, contentEditable: false }, '\u00a0'),
          h(props.as, attrs, slots.default?.()),
          h('span', { style: { fontSize: 0, lineHeight: 0 }, contentEditable: false }, '\u00a0'),
        ])
      }

      return h(props.as, attrs, slots.default?.())
    }
  },
})

