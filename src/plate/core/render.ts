import { h } from 'vue'
import type { VNode } from 'vue'
import { DOMEditor } from 'slate-vue3/dom'
import type {
  AnyObject,
  PlateEditor,
  PlatePlugin,
  PlateRenderConfig,
  PlateElementProps,
  PlateLeafProps,
} from './types'
import { getElementPlugin } from './editor'
import { cx, mergeStyle } from './utils'

const DEFAULT_TAG = 'div'

function findPath(editor: PlateEditor, node: AnyObject): number[] | undefined {
  try {
    return DOMEditor.findPath(editor as any, node as any)
  } catch {
    return undefined
  }
}

export function getPluginNodeProps(
  editor: PlateEditor,
  plugin: PlatePlugin,
  node: AnyObject | undefined,
): AnyObject {
  const config = plugin.inject?.nodeProps
  if (!config) return {}

  const nodeKey = config.nodeKey ?? plugin.node?.type ?? plugin.key
  const value = node?.[nodeKey]

  if (value === undefined || value === config.defaultNodeValue) return {}

  const props: AnyObject = {}

  if (config.classNames?.[value]) {
    props.class = config.classNames[value]
  }

  const styleKey = config.styleKey ?? nodeKey
  props.style = { [styleKey]: value }

  const ctx = {
    editor,
    plugin,
    nodeKey,
    value,
    element: node?.type !== undefined ? node : undefined,
    text: node?.type === undefined ? node : undefined,
  }

  if (config.transformClassName) {
    const className = config.transformClassName(ctx)
    if (className) props.class = cx(props.class, className)
  }
  if (config.transformStyle) {
    props.style = mergeStyle(props.style, config.transformStyle(ctx))
  }
  if (config.transformProps) {
    Object.assign(props, config.transformProps({ ...ctx, props }))
  }

  return props
}

export function matchesNode(plugin: PlatePlugin, node: AnyObject, kind: 'element' | 'leaf') {
  if (plugin.node.match) return plugin.node.match(node)
  const type = plugin.node.type
  if (!type) return false
  return kind === 'element' ? node.type === type : !!node[type]
}

export function getLeafPlugins(editor: PlateEditor): PlatePlugin[] {
  return (editor.meta?.pluginCache?.node?.isLeaf ?? [])
    .map((key) => editor.plugins[key])
    .filter(Boolean)
}

/**
 * Renders a Slate element through the matching plugin. Mirrors Plate's
 * `pipeRenderElement` + `pluginRenderElement`.
 */
export function pipeRenderElement(editor: PlateEditor, props: AnyObject): VNode {
  const { element, attributes, children } = props as {
    element: AnyObject
    attributes: AnyObject
    children: any
  }

  const plugin = getElementPlugin(editor, element)
  if (!plugin) {
    return h(DEFAULT_TAG, attributes, children)
  }

  const injected = getPluginNodeProps(editor, plugin, element)

  // Apply inject.nodeProps from plugins targeting this node type (e.g. list →
  // paragraph), mirroring Plate's cross-plugin injection.
  for (const other of Object.values(editor.plugins ?? {})) {
    const config = other.inject?.nodeProps
    if (!config?.targetPlugins?.length) continue
    if (
      config.targetPlugins.includes(plugin.key) ||
      config.targetPlugins.includes(plugin.node.type)
    ) {
      Object.assign(injected, getPluginNodeProps(editor, other, element))
    }
  }

  const mergedAttributes = {
    ...attributes,
    class: cx(attributes?.class, injected.class),
    style: mergeStyle(attributes?.style, injected.style),
  }

  const render = (plugin.render ?? {}) as PlateRenderConfig
  const component = render.node ?? plugin.node?.component

  if (component) {
    const getProps = render.getProps?.({ editor, plugin, element })
    if (getProps) Object.assign(mergedAttributes, getProps)

    const componentProps: PlateElementProps = {
      editor,
      plugin,
      element,
      attributes: mergedAttributes,
      path: findPath(editor, element),
    }

    return h(component as any, componentProps, { default: () => children })
  }

  const tag = render.as ?? DEFAULT_TAG
  const extraProps = render.getProps?.({ editor, plugin, element }) ?? {}

  return h(tag, { ...mergedAttributes, ...extraProps }, children)
}

/**
 * Renders a Slate leaf through matching plugins. Mirrors Plate's
 * `pipeRenderLeaf` + `pluginRenderLeaf`.
 */
export function pipeRenderLeaf(editor: PlateEditor, props: AnyObject): VNode {
  const { attributes, children, leaf, text, leafPosition } = props as {
    attributes: AnyObject
    children: any
    leaf: AnyObject
    text: AnyObject
    leafPosition?: any
  }

  const matching = getLeafPlugins(editor).filter((plugin) => matchesNode(plugin, leaf, 'leaf'))

  if (!matching.length) {
    return h('span', attributes, children)
  }

  let content: VNode = h('span', attributes, children)

  for (const plugin of matching) {
    const injected = getPluginNodeProps(editor, plugin, leaf)
    const component = plugin.render?.node ?? plugin.node?.component
    const tag = plugin.render?.as ?? 'span'

    const leafProps: PlateLeafProps = {
      editor,
      plugin,
      leaf,
      text,
      leafPosition,
      attributes: injected,
    }

    // Snapshot the current VNode: the slot closure must not capture the
    // mutable `content` variable, otherwise the outer wrapper renders itself.
    const child = content

    content = component
      ? h(component as any, leafProps, { default: () => child })
      : h(tag, { ...injected }, child)
  }

  return content
}

/**
 * Collects decorations from plugins. Mirrors Plate's `pipeDecorate`.
 */
export function pipeDecorate(editor: PlateEditor, entry: [AnyObject, number[]]): AnyObject[] {
  const ranges: AnyObject[] = []

  for (const key of editor.meta?.pluginCache?.decorate ?? []) {
    const plugin = editor.plugins[key]
    const next = plugin?.decorate?.(entry, editor)
    if (next?.length) ranges.push(...next)
  }

  return ranges
}

export function hasDecorations(editor: PlateEditor): boolean {
  return (editor.meta?.pluginCache?.decorate?.length ?? 0) > 0
}

export function pipeRenderElementStatic(editor: PlateEditor, props: AnyObject): VNode {
  return pipeRenderElement(editor, props)
}

export function pipeRenderLeafStatic(editor: PlateEditor, props: AnyObject): VNode {
  return pipeRenderLeaf(editor, props)
}
