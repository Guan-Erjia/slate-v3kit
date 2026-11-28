import type {
  AnyObject,
  PlatePlugin,
  PlatePluginConfig,
  PluginContext,
  PluginExtension,
} from './types'
import { isFunction, isPlainObject, mergeDeep, uniq } from './utils'

const DEFAULTS = (key: string) => ({
  key,
  node: { type: key },
  options: {},
  render: {},
  handlers: {},
  inject: {},
  api: {},
  transforms: {},
  shortcuts: {},
  dependencies: [],
  plugins: [],
  priority: 100,
  enabled: true,
  __extensions: [],
  __apiExtensions: [],
})

/** Merge a partial config into a plugin without applying deferred extensions. */
export function mergePluginConfig(
  base: Partial<PlatePlugin>,
  patch: Partial<PlatePluginConfig> | undefined,
): Partial<PlatePlugin> {
  if (!patch) return { ...base }

  const output: AnyObject = { ...base }

  for (const key of Object.keys(patch) as Array<keyof PlatePluginConfig>) {
    if (key === 'plugins') {
      const next = patch.plugins
      output.plugins = next ? [...(base.plugins ?? []), ...next] : base.plugins ?? []
      continue
    }

    if (key === 'dependencies') {
      output.dependencies = uniq([...(base.dependencies ?? []), ...(patch.dependencies ?? [])])
      continue
    }

    if (key === '__extensions' as any) {
      continue
    }

    const next = (patch as AnyObject)[key]
    const prev = (base as AnyObject)[key]

    if (
      (key === 'node' ||
        key === 'render' ||
        key === 'options' ||
        key === 'handlers' ||
        key === 'inject' ||
        key === 'shortcuts' ||
        key === 'api' ||
        key === 'transforms') &&
      isPlainObject(prev) &&
      isPlainObject(next)
    ) {
      output[key] = mergeDeep(prev, next)
      continue
    }

    if (next !== undefined) output[key] = next
  }

  return output
}

function clonePluginState(plugin: PlatePlugin, patch: Partial<PlatePlugin> = {}): PlatePlugin {
  return createPlatePlugin({
    ...plugin,
    ...patch,
    __extensions: patch.__extensions ?? [...(plugin.__extensions ?? [])],
    __apiExtensions: patch.__apiExtensions ?? [...(plugin.__apiExtensions ?? [])],
  } as AnyObject)
}

/**
 * Creates a Plate-style plugin. This is the Vue counterpart of Plate's
 * `createSlatePlugin` + `createPlatePlugin`, keeping their builder API:
 * `extend`, `configure`, `extendApi`, `extendTransforms`, `overrideEditor`.
 */
export function createPlatePlugin(config: PluginExtension | Partial<PlatePluginConfig> = {}): PlatePlugin {
  let base: AnyObject
  let initialConfiguration: PluginExtension | undefined

  if (isFunction(config)) {
    base = mergeDeep(DEFAULTS(''), {})
    initialConfiguration = config
  } else {
    base = mergeDeep(DEFAULTS(config.key ?? ''), config as AnyObject)
  }

  const key = (base.key ?? '') as string
  base.key = key
  base.node = { type: key, ...(base.node ?? {}) }

  if (base.node.isLeaf && base.node.isDecoration === undefined) {
    base.node.isDecoration = true
  }

  if (initialConfiguration) {
    base.__configuration = initialConfiguration
  }

  const plugin = base as PlatePlugin

  plugin.clone = () => clonePluginState(plugin)

  plugin.configure = (next) => clonePluginState(plugin, { __configuration: next })

  plugin.extend = (next) => {
    if (isFunction(next)) {
      return clonePluginState(plugin, {
        __extensions: [...plugin.__extensions, next as PluginExtension],
      })
    }

    return createPlatePlugin(mergePluginConfig(plugin, next as Partial<PlatePluginConfig>) as AnyObject)
  }

  plugin.extendApi = (extension) =>
    clonePluginState(plugin, {
      __apiExtensions: [
        ...plugin.__apiExtensions,
        { extension, kind: 'api', pluginSpecific: true },
      ],
    })

  plugin.extendTransforms = (extension) =>
    clonePluginState(plugin, {
      __apiExtensions: [
        ...plugin.__apiExtensions,
        { extension, kind: 'transform', pluginSpecific: true },
      ],
    })

  plugin.overrideEditor = (extension) =>
    clonePluginState(plugin, {
      __apiExtensions: [
        ...plugin.__apiExtensions,
        { extension, kind: 'override', pluginSpecific: false },
      ],
    })

  plugin.withComponent = (component) =>
    plugin.extend({
      node: { component },
      render: { node: component },
    })

  return plugin
}

export function getEditorPlugin(editor: any, plugin: PlatePlugin): PluginContext {
  return {
    editor,
    plugin,
    type: plugin.node?.type ?? plugin.key,
    api: editor.api,
    tf: editor.transforms,
    getOptions: () => plugin.options,
    getOption: (key, ...args) => {
      const options = plugin.options ?? {}
      if (key in options) return options[key]
      return (plugin as AnyObject).selectors?.[key]?.(...args)
    },
    setOption: (key, value) => {
      plugin.options[key] = value
    },
    setOptions: (options) => {
      if (isFunction(options)) {
        options(plugin.options)
      } else {
        Object.assign(plugin.options, options)
      }
    },
  }
}
