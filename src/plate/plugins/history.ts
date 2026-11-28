import { HistoryEditor } from 'slate-history'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlatePlugin } from '../core/types'
import { KEYS } from './keys'

export const HistoryPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.history,
  options: { maxUndos: 100 },
}).extendTransforms(({ editor }) => ({
  undo: () => {
    if (HistoryEditor.isHistoryEditor(editor as any)) {
      HistoryEditor.undo(editor as any)
    }
  },
  redo: () => {
    if (HistoryEditor.isHistoryEditor(editor as any)) {
      HistoryEditor.redo(editor as any)
    }
  },
})) as PlatePlugin
