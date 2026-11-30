import { createPlatePlugin } from '../core/create-plugin'
import type { PlatePlugin } from '../core/types'
import {
  deserializeMarkdown,
  parseSlateValue,
  serializeHtml,
  serializeMarkdown,
} from '../serialize'
import { KEYS } from './keys'

export type ExportFormat = 'json' | 'markdown' | 'html'

/**
 * Import / export through the core layer:
 *
 *   editor.api.serialize.toMarkdown()   editor.tf.serialize.fromMarkdown(text)
 *   editor.api.serialize.toHtml()       editor.tf.serialize.fromJson(text)
 *   editor.api.serialize.toJson()
 */
export const SerializePlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.serialize,
})
  .extendApi(({ editor }) => ({
    serialize: {
      toJson: () => JSON.stringify(editor.children, null, 2),
      toMarkdown: () => serializeMarkdown(editor.children),
      toHtml: (title?: string) => serializeHtml(editor.children, { title }),
    },
  }))
  .extendTransforms(({ editor }) => ({
    serialize: {
      fromJson: (input: string | unknown[]) => editor.tf.setValue(parseSlateValue(input)),
      fromMarkdown: (text: string) => editor.tf.setValue(deserializeMarkdown(text)),
    },
  })) as PlatePlugin
