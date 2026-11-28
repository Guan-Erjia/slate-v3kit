import { defineComponent, h, provide, ref, type PropType } from 'vue'
import { Slate } from 'slate-vue3'
import type { PlateEditor } from '../core/types'
import { PLATE_EDITOR, PLATE_VERSION } from '../core/context'
import {
  hasDecorations,
  pipeDecorate,
  pipeRenderElement,
  pipeRenderLeaf,
} from '../core/render'

/**
 * Vue counterpart of Plate's `<Plate>`: provides the editor/plugin context and
 * wires the plugin render pipelines into slate-vue3's `<Slate>`.
 */
export const Plate = defineComponent({
  name: 'Plate',
  props: {
    editor: {
      type: Object as PropType<PlateEditor>,
      required: true,
    },
    readOnly: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { slots }) {
    const version = ref(0)

    provide(PLATE_EDITOR, props.editor)
    provide(PLATE_VERSION, version)

    props.editor.dom = props.editor.dom ?? {}
    props.editor.dom.readOnly = props.readOnly

    const renderElement = (elementProps: any) => pipeRenderElement(props.editor, elementProps)
    const renderLeaf = (leafProps: any) => pipeRenderLeaf(props.editor, leafProps)
    const decorate = hasDecorations(props.editor)
      ? (entry: any) => pipeDecorate(props.editor, entry)
      : undefined

    return () =>
      h(
        Slate as any,
        {
          editor: props.editor,
          renderElement,
          renderLeaf,
          decorate,
          onChange: () => {
            version.value++
          },
        },
        slots,
      )
  },
})
