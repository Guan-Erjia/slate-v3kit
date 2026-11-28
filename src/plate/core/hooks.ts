import { computed, inject, onUpdated, shallowRef, watch, type ShallowRef } from 'vue'
import { useEditor as useSlateEditor, useElementProps, useSelected } from 'slate-vue3'
import { DOMEditor } from 'slate-vue3/dom'
import type { PlateEditor, PlatePlugin } from './types'
import { PLATE_VERSION } from './context'
import { createPlateEditor, type CreatePlateEditorOptions } from './editor'

/** Editor ref from the surrounding `<Plate>` / `<Slate>` context. */
export function useEditorRef(): PlateEditor {
  return useSlateEditor() as unknown as PlateEditor
}

/** Alias kept for parity with Plate. */
export const useEditor = useEditorRef

/**
 * Subscribe to a derived editor value. Reruns on Slate changes (via the
 * `<Plate>` change counter) and selection updates.
 */
export function useEditorState<T>(
  selector: (editor: PlateEditor) => T,
  equalityFn: (a: T, b: T) => boolean = Object.is,
) {
  const editor = useEditorRef()
  const version = inject(PLATE_VERSION, null)
  const state = shallowRef(selector(editor)) as ShallowRef<T>

  const update = () => {
    const next = selector(editor)
    if (!equalityFn(state.value, next)) {
      state.value = next
    }
  }

  if (version) watch(version, update)
  watch(() => editor.selection, update)
  onUpdated(update)
  update()

  return state
}

/** Read a plugin option reactively. */
export function usePluginOption<T = any>(plugin: string | PlatePlugin, key: string) {
  return useEditorState((current) => current.getOption(plugin, key) as T)
}

/** Current element path (must be used inside an element renderer). */
export function usePath() {
  const editor = useEditorRef()
  const props = useElementProps()
  return computed(() => DOMEditor.findPath(editor as any, props.element as any))
}

/** Current element (must be used inside an element renderer). */
export function useElement() {
  return useElementProps().element
}

/** Creates an editor with the app's Plate-style plugin architecture. */
export function usePlateEditor<T extends PlateEditor = PlateEditor>(
  options: CreatePlateEditorOptions = {},
): T {
  return createPlateEditor<T>(options)
}

export { useSelected }
