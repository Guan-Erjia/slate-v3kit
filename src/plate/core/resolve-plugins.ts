import type {
  AnyObject,
  PlateEditor,
  PlatePlugin,
  PluginCache,
  PluginContext,
  ShortcutEntry,
} from './types'
import { createPlatePlugin, getEditorPlugin, mergePluginConfig } from './create-plugin'
import { isFunction, mergeDeep, uniq } from './utils'

const createCache = (): PluginCache => ({
  node: {
    isLeaf: [],
    isElement: [],
    types: {},
  },
  render: {
    aboveEditable: [],
    beforeEditable: [],
    afterEditable: [],
    aboveSlate: [],
  },
  decorate: [],
  shortcuts: [],
})

function resolvePlugin(editor: PlateEditor, source: PlatePlugin): PlatePlugin {
  let plugin = createPlatePlugin(mergeDeep({}, source)) as PlatePlugin
  plugin.__resolved = true

  if (plugin.__configuration) {
    const config = isFunction(plugin.__configuration)
      ? plugin.__configuration(getEditorPlugin(editor, plugin))
      : plugin.__configuration
    plugin = createPlatePlugin(mergePluginConfig(plugin, config) as AnyObject) as PlatePlugin
    plugin.__configuration = undefined
  }

  if (plugin.__extensions?.length) {
    for (const extension of plugin.__extensions) {
      const config = isFunction(extension)
        ? extension(getEditorPlugin(editor, plugin))
        : extension
      plugin = createPlatePlugin(mergePluginConfig(plugin, config) as AnyObject) as PlatePlugin
    }
    plugin.__extensions = []
  }

  if (plugin.node.component) plugin.render.node = plugin.render.node ?? plugin.node.component
  if (plugin.render.node) plugin.node.component = plugin.node.component ?? plugin.render.node

  return plugin
}

function applyObjectExtension(editor: PlateEditor, plugin: PlatePlugin, extension: AnyObject, target: 'api' | 'transforms') {
  const store = editor[target] as AnyObject
  const namespace = plugin.key

  if (extension[namespace] && typeof extension[namespace] === 'object') {
    store[namespace] = mergeDeep(store[namespace] ?? {}, extension[namespace])
  }

  const flat = { ...extension }
  delete flat[namespace]
  Object.assign(store, flat)
}

function applyPluginMethods(editor: PlateEditor, plugin: PlatePlugin) {
  if (plugin.api && Object.keys(plugin.api).length > 0) {
    editor.api[plugin.key] = mergeDeep(editor.api[plugin.key] ?? {}, plugin.api)
    Object.assign(editor.api, plugin.api)
  }
  if (plugin.transforms && Object.keys(plugin.transforms).length > 0) {
    editor.transforms[plugin.key] = mergeDeep(editor.transforms[plugin.key] ?? {}, plugin.transforms)
    Object.assign(editor.transforms, plugin.transforms)
  }

  for (const item of plugin.__apiExtensions ?? []) {
    const ctx: PluginContext = getEditorPlugin(editor, plugin)
    const extension = item.extension(ctx) ?? {}

    if (item.kind === 'override') {
      if (extension.api) applyObjectExtension(editor, plugin, extension.api, 'api')
      if (extension.transforms) applyObjectExtension(editor, plugin, extension.transforms, 'transforms')
    } else if (item.kind === 'transform') {
      if (item.pluginSpecific) {
        editor.transforms[plugin.key] = mergeDeep(editor.transforms[plugin.key] ?? {}, extension)
      }
      applyObjectExtension(editor, plugin, extension, 'transforms')
    } else {
      if (item.pluginSpecific) {
        editor.api[plugin.key] = mergeDeep(editor.api[plugin.key] ?? {}, extension)
      }
      applyObjectExtension(editor, plugin, extension, 'api')
    }
  }

  plugin.__apiExtensions = []
}

function resolveShortcutHandler(editor: PlateEditor, plugin: PlatePlugin, name: string) {
  const transforms = editor.transforms as AnyObject
  const api = editor.api as AnyObject

  return (
    transforms[plugin.key]?.[name] ??
    transforms[name] ??
    api[plugin.key]?.[name] ??
    api[name]
  )
}

function normalizeShortcutKeys(keys: ShortcutEntry['keys']): string[][] {
  if (typeof keys === 'string') return [keys.split(/\s+/).filter(Boolean)]
  if (!keys.length) return []

  const list = Array.isArray(keys[0]) ? (keys as string[][]) : [keys as string[]]
  return list.map((item) => item.flatMap((key) => key.split('+')))
}

function registerShortcuts(editor: PlateEditor, plugin: PlatePlugin) {
  for (const [name, shortcut] of Object.entries(plugin.shortcuts ?? {})) {
    if (!shortcut) continue

    const keys = normalizeShortcutKeys(shortcut.keys).map((key) => key.join('+'))
    const handler =
      shortcut.handler ??
      ((ctx) => {
        const fn = resolveShortcutHandler(editor, plugin, name)
        if (typeof fn === 'function') return fn(ctx)
      })

    editor.meta.pluginCache.shortcuts.push({
      ...shortcut,
      name,
      plugin,
      priority: plugin.priority,
      keys,
      handler,
    })
  }
}

export function resolvePlugins(editor: PlateEditor, plugins: PlatePlugin[] = []) {
  editor.plugins = {}
  editor.meta = {
    pluginList: [],
    pluginCache: createCache(),
  }

  const pluginMap = new Map<string, PlatePlugin>()

  const processPlugin = (plugin: PlatePlugin) => {
    const resolved = resolvePlugin(editor, plugin)

    if (resolved.key) {
      const existing = pluginMap.get(resolved.key)
      pluginMap.set(
        resolved.key,
        existing
          ? (createPlatePlugin(mergeDeep({}, existing, resolved)) as PlatePlugin)
          : resolved,
      )
    }

    resolved.plugins?.forEach(processPlugin)
  }

  plugins.forEach(processPlugin)

  const enabled = Array.from(pluginMap.values()).filter((plugin) => plugin.enabled !== false)
  enabled.sort((a, b) => b.priority - a.priority)

  const ordered: PlatePlugin[] = []
  const visited = new Set<string>()

  const visit = (plugin: PlatePlugin) => {
    if (visited.has(plugin.key)) return
    visited.add(plugin.key)

    for (const dependency of plugin.dependencies ?? []) {
      const dependencyPlugin = pluginMap.get(dependency)
      if (dependencyPlugin) visit(dependencyPlugin)
    }

    ordered.push(plugin)
  }

  enabled.forEach(visit)

  editor.meta.pluginList = ordered
  editor.plugins = Object.fromEntries(ordered.map((plugin) => [plugin.key, plugin]))

  for (const plugin of ordered) {
    const cache = editor.meta.pluginCache

    if (plugin.node?.type) {
      cache.node.types[plugin.node.type] = plugin.key
    }
    if (plugin.node?.isLeaf) cache.node.isLeaf.push(plugin.key)
    if (plugin.node?.isElement) cache.node.isElement.push(plugin.key)
    if (plugin.render?.aboveEditable) cache.render.aboveEditable.push(plugin.key)
    if (plugin.render?.beforeEditable) cache.render.beforeEditable.push(plugin.key)
    if (plugin.render?.afterEditable) cache.render.afterEditable.push(plugin.key)
    if (plugin.render?.aboveSlate) cache.render.aboveSlate.push(plugin.key)
    if (plugin.decorate) cache.decorate.push(plugin.key)

    registerShortcuts(editor, plugin)
  }

  for (const plugin of ordered) {
    applyPluginMethods(editor, plugin)
  }

  editor.meta.pluginCache.shortcuts.sort((a, b) => b.priority - a.priority)

  for (const plugin of ordered) {
    if (plugin.extendEditor) {
      plugin.extendEditor(getEditorPlugin(editor, plugin))
    }
  }

  editor.tf = editor.transforms

  return editor
}

export function getPluginList(editor: PlateEditor): PlatePlugin[] {
  return editor.meta?.pluginList ?? []
}

export function getPluginKeys(editor: PlateEditor): string[] {
  return uniq(getPluginList(editor).map((plugin) => plugin.key))
}
