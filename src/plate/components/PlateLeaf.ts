import { defineComponent, h, type PropType } from 'vue'
import type { AnyObject, PlateEditor, PlatePlugin } from '../core/types'

/**
 * Base leaf component matching Plate's `<PlateLeaf>`.
 */
export const PlateLeaf = defineComponent({
  name: 'PlateLeaf',
  props: {
    as: { type: String, default: 'span' },
    editor: { type: Object as PropType<PlateEditor>, required: true },
    plugin: { type: Object as PropType<PlatePlugin>, required: true },
    leaf: { type: Object, required: true },
    text: { type: Object, default: undefined },
    attributes: { type: Object, default: () => ({}) },
    leafPosition: { type: Object, default: undefined },
    className: { type: [String, Array, Object], default: undefined },
    style: { type: [String, Array, Object], default: undefined },
  },
  setup(props, { slots }) {
    return () => {
      const attributes = (props.attributes ?? {}) as AnyObject

      return h(
        props.as,
        {
          ...attributes,
          class: [attributes.class, props.className],
          style: [attributes.style, props.style],
        },
        slots.default?.(),
      )
    }
  },
})
