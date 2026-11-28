import type { Component } from 'vue'

export type AnyObject = Record<string, any>

export type AnyFunction = (...args: any[]) => any

/**
 * A Vue component (or functional component) used to render a Slate node.
 * Mirrors Plate's `NodeComponent`.
 */
export type NodeComponent = Component | AnyFunction

export interface Shortcut {
  /**
   * Keyboard combinations, e.g. `'Mod+b'` or `['Mod', 'Shift', 'x']`.
   * `Mod` maps to Cmd on macOS and Ctrl elsewhere.
   */
  keys: string | string[] | string[][]
  /** Custom handler. Defaults to the plugin transform/API method with the same name. */
  handler?: (ctx: { editor: PlateEditor; event: KeyboardEvent }) => boolean | void
  preventDefault?: boolean
}

export interface NodePropsConfig {
  /** Element/text property used to derive the DOM props. Defaults to `plugin.node.type`. */
  nodeKey?: string
  /** CSS property used for the generated style. Defaults to `nodeKey`. */
  styleKey?: string
  /** Value that should not produce any DOM props. */
  defaultNodeValue?: any
  /** Map of node values to class names. */
  classNames?: Record<string, string>
  /** Only inject props into these node types. */
  targetPlugins?: string[]
  transformClassName?: (ctx: TransformNodePropsContext) => string | undefined
  transformStyle?: (ctx: TransformNodePropsContext) => AnyObject | undefined
  transformProps?: (ctx: TransformNodePropsContext & { props: AnyObject }) => AnyObject | undefined
}

export interface TransformNodePropsContext {
  editor: PlateEditor
  plugin: PlatePlugin
  element?: AnyObject
  text?: AnyObject
  nodeKey: string
  value: any
}

export interface PlateNodeConfig {
  /** Type used to match element nodes (`node.type`) or leaf marks (`node[type]`). */
  type: string
  isElement?: boolean
  isLeaf?: boolean
  isInline?: boolean
  isVoid?: boolean
  isDecoration?: boolean
  component?: NodeComponent | null
  /** Custom matcher used for leaves/elements instead of the default type check. */
  match?: (node: AnyObject) => boolean
}

export interface PlateRenderConfig {
  /** HTML tag used when no component is provided. */
  as?: keyof HTMLElementTagNameMap
  /** Component rendering element nodes or leaves. */
  node?: NodeComponent | null
  /** Component rendering leaf text nodes. */
  leaf?: NodeComponent | null
  aboveEditable?: Component
  beforeEditable?: Component
  afterEditable?: Component
  aboveSlate?: Component
  /** Extra DOM props derived from the node (e.g. `href` for links). */
  getProps?: (ctx: { editor: PlateEditor; plugin: PlatePlugin; element: AnyObject }) => AnyObject
}

export interface PlatePluginConfig {
  key: string
  node?: Partial<PlateNodeConfig>
  options?: AnyObject
  render?: PlateRenderConfig
  handlers?: {
    onKeyDown?: (ctx: { editor: PlateEditor; event: KeyboardEvent }) => boolean | void
    [key: string]: AnyFunction | undefined
  }
  inject?: {
    nodeProps?: NodePropsConfig
    targetPlugins?: string[]
  }
  decorate?: (entry: [AnyObject, number[]], editor: PlateEditor) => AnyObject[] | undefined
  extendEditor?: (ctx: PluginContext) => PlateEditor
  api?: AnyObject
  transforms?: AnyObject
  shortcuts?: Record<string, Shortcut>
  dependencies?: string[]
  plugins?: PlatePlugin[]
  priority?: number
  enabled?: boolean
}

export type PluginExtension =
  | Partial<PlatePluginConfig>
  | ((ctx: PluginContext) => Partial<PlatePluginConfig>)

export interface PluginContext {
  editor: PlateEditor
  plugin: PlatePlugin
  type: string
  api: AnyObject
  tf: AnyObject
  getOptions: () => AnyObject
  getOption: (key: string, ...args: any[]) => any
  setOption: (key: string, value: any) => void
  setOptions: (options: AnyObject | ((draft: AnyObject) => void)) => void
}

interface ApiExtension {
  extension: AnyFunction
  kind: 'api' | 'transform' | 'override'
  pluginSpecific?: boolean
}

export interface PlatePlugin extends PlatePluginConfig {
  key: string
  node: PlateNodeConfig
  options: AnyObject
  render: PlateRenderConfig
  handlers: NonNullable<PlatePluginConfig['handlers']>
  inject: NonNullable<PlatePluginConfig['inject']>
  api: AnyObject
  transforms: AnyObject
  shortcuts: Record<string, Shortcut>
  dependencies: string[]
  plugins: PlatePlugin[]
  priority: number
  enabled: boolean
  __extensions: PluginExtension[]
  __apiExtensions: ApiExtension[]
  __configuration?: PluginExtension
  __resolved?: boolean
  clone: () => PlatePlugin
  configure: (config: PluginExtension) => PlatePlugin
  extend: (config: PluginExtension) => PlatePlugin
  extendApi: (extension: (ctx: PluginContext) => AnyObject) => PlatePlugin
  extendTransforms: (extension: (ctx: PluginContext) => AnyObject) => PlatePlugin
  overrideEditor: (
    extension: (ctx: PluginContext) => {
      api?: AnyObject
      transforms?: AnyObject
    },
  ) => PlatePlugin
  withComponent: (component: NodeComponent) => PlatePlugin
}

export interface PluginCache {
  node: {
    isLeaf: string[]
    isElement: string[]
    types: Record<string, string>
  }
  render: {
    aboveEditable: string[]
    beforeEditable: string[]
    afterEditable: string[]
    aboveSlate: string[]
  }
  decorate: string[]
  shortcuts: ShortcutEntry[]
}

export interface ShortcutEntry extends Shortcut {
  name: string
  plugin: PlatePlugin
  priority: number
}

export interface PlateMeta {
  pluginList: PlatePlugin[]
  pluginCache: PluginCache
}

/**
 * The editor object used across the Plate-style layer. Slate methods stay
 * available; the index signature keeps the public surface close to Plate's
 * untyped runtime API without depending on Slate's generic instantiations.
 */
export interface PlateEditor {
  [key: string]: any
  id: string
  children: any[]
  selection: any
  operations: any[]
  marks: any
  plugins: Record<string, PlatePlugin>
  meta: PlateMeta
  api: AnyObject
  transforms: AnyObject
  tf: AnyObject
  isInline: (element: AnyObject) => boolean
  isVoid: (element: AnyObject) => boolean
  getPlugin: (plugin: string | PlatePlugin) => PlatePlugin
  getType: (plugin: string | PlatePlugin) => string
  getOptions: (plugin: string | PlatePlugin) => AnyObject
  getOption: (plugin: string | PlatePlugin, key: string, ...args: any[]) => any
  setOption: (plugin: string | PlatePlugin, key: string, value: any) => void
  setOptions: (plugin: string | PlatePlugin, options: AnyObject) => void
  getApi: () => AnyObject
  getTransforms: () => AnyObject
}

export interface PlateElementProps {
  editor: PlateEditor
  plugin: PlatePlugin
  element: AnyObject
  attributes: AnyObject
  path?: number[]
  children?: any
}

export interface PlateLeafProps {
  editor: PlateEditor
  plugin: PlatePlugin
  leaf: AnyObject
  text?: AnyObject
  attributes: AnyObject
  leafPosition?: any
  children?: any
}
