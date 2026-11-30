export * from './core/types'
export { createPlatePlugin, getEditorPlugin } from './core/create-plugin'
export { withPlate, createPlateEditor, getElementPlugin } from './core/editor'
export type { WithPlateOptions, CreatePlateEditorOptions } from './core/editor'
export { resolvePlugins } from './core/resolve-plugins'
export {
  pipeRenderElement,
  pipeRenderLeaf,
  pipeDecorate,
  getPluginNodeProps,
  getLeafPlugins,
  matchesNode,
} from './core/render'
export { handleKeyDown, isHotkey } from './core/keyboard'
export {
  useEditorRef,
  useEditor,
  useEditorState,
  usePluginOption,
  usePath,
  usePlateEditor,
  useElement,
  useSelected,
} from './core/hooks'
export { PLATE_EDITOR, PLATE_VERSION } from './core/context'

export { Plate } from './components/Plate'
export { PlateContent } from './components/PlateContent'
export { PlateElement } from './components/PlateElement'
export { PlateLeaf } from './components/PlateLeaf'

export { KEYS } from './plugins/keys'
export * from './plugins/basic'
export * from './plugins/block'
export * from './plugins/inline'
export * from './plugins/table'
export * from './plugins/media'
export * from './plugins/upload'
export * from './plugins/serialize'
export { serializeMarkdown, deserializeMarkdown, serializeHtml, downloadTextFile, parseSlateValue } from './serialize'
export * from './plugins/toc'
export * from './plugins/annotations'
export * from './plugins/history'
export * from './plugins/list'
export * from './editor/plugins'
export * from './editor/create-editor'
