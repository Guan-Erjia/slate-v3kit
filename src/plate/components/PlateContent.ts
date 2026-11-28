import { computed, defineComponent, Fragment, h } from 'vue'
import { Editable } from 'slate-vue3'
import { useEditorRef } from '../core/hooks'
import { handleKeyDown } from '../core/keyboard'
import type { PlateEditor, PlatePlugin } from '../core/types'

function getPluginComponents(editor: PlateEditor, key: keyof PlatePlugin['render']) {
  return (editor.meta?.pluginCache?.render?.[key as 'beforeEditable'] ?? [])
    .map((pluginKey) => editor.plugins[pluginKey]?.render?.[key])
    .filter(Boolean) as any[]
}

/**
 * Vue counterpart of Plate's `<PlateContent>`: renders `<Editable>` with the
 * plugin shortcuts and the plugin-provided render hooks.
 */
export const PlateContent = defineComponent({
  name: 'PlateContent',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const editor = useEditorRef()

    const beforeEditable = computed(() => getPluginComponents(editor, 'beforeEditable'))
    const afterEditable = computed(() => getPluginComponents(editor, 'afterEditable'))
    const aboveEditable = computed(() => getPluginComponents(editor, 'aboveEditable'))

    return () => {
      const handleKeydown = (event: KeyboardEvent) => {
        if (handleKeyDown(editor, event)) return
        const handler = (attrs as any).onKeydown
        if (typeof handler === 'function') handler(event)
      }

      const mergedAttrs = { ...attrs, onKeydown: handleKeydown }

      let editable: any = h(Editable, mergedAttrs, slots.default?.())

      for (const component of aboveEditable.value) {
        const child = editable
        editable = h(component, null, { default: () => child })
      }

      return h(Fragment, null, [
        ...beforeEditable.value.map((component, i) =>
          h(component, { ...mergedAttrs, key: `before-editable-${i}` }),
        ),
        editable,
        ...afterEditable.value.map((component, i) =>
          h(component, { ...mergedAttrs, key: `after-editable-${i}` }),
        ),
      ])
    }
  },
})
