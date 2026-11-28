import { createReactiveEditor } from 'slate-vue3'
import { withHistory } from 'slate-history'
import { withPlate } from '../core/editor'
import type { PlateEditor } from '../core/types'
import { appPlugins } from './plugins'

/**
 * Creates the Slate stack (`createReactiveEditor` includes DOM behavior) and
 * then applies the Plate-style plugin architecture.
 */
export function createAppEditor(value: any[]): PlateEditor {
  const editor = withHistory(createReactiveEditor() as any) as unknown as PlateEditor
  return withPlate(editor, { plugins: appPlugins, value })
}
