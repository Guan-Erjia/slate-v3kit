import { Editor, Element, Transforms } from 'slate'
import { DOMEditor } from 'slate-vue3/dom'
import type { AnyObject, PlateEditor, PlatePlugin } from './types'
import { resolvePlugins } from './resolve-plugins'

let editorId = 0

const nextId = () => `plate-${++editorId}`

export function createDefaultApi(editor: PlateEditor): AnyObject {
  return {
    isMarkActive: (type: string) => {
      const marks = Editor.marks(editor as any) as AnyObject | null
      const value = marks?.[type]
      return value !== undefined && value !== null && value !== false
    },
    getMark: (type: string) => {
      const marks = Editor.marks(editor as any) as AnyObject | null
      return marks?.[type]
    },
    isBlockActive: (type: string) => {
      const { selection } = editor
      if (!selection) return false

      const [match] = Editor.nodes(editor as any, {
        at: selection,
        mode: 'lowest',
        match: (node: any) =>
          Element.isElement(node) && Editor.isBlock(editor as any, node) && node.type === type,
      })

      return !!match
    },
    isType: (type: string) => {
      const { selection } = editor
      if (!selection) return false

      const [match] = Editor.nodes(editor as any, {
        at: selection,
        mode: 'lowest',
        match: (node: any) => node.type === type,
      })

      return !!match
    },
    findPath: (node: any) => DOMEditor.findPath(editor as any, node),
    string: (node: any) => Editor.string(editor as any, node),
    /** Path of the top-level block that contains the selection (or `undefined`). */
    getBlockPath: (): number[] | undefined => {
      const { selection } = editor
      if (!selection) return undefined
      return selection.anchor.path.slice(0, 1)
    },
    /** Document value (the editor children). */
    getValue: () => editor.children,
    /** Scrolls the DOM element of a node into view. */
    scrollToNode: (node: any, options: ScrollIntoViewOptions = { behavior: 'smooth', block: 'center' }) => {
      try {
        DOMEditor.toDOMNode(editor as any, node).scrollIntoView(options)
      } catch {
        // node not mounted
      }
    },
  }
}

export function createDefaultTransforms(editor: PlateEditor): AnyObject {
  return {
    toggleMark: (type: string, value: any = true) => {
      const marks = Editor.marks(editor as any) as AnyObject | null
      if (marks?.[type] === value || (value === true && marks?.[type])) {
        editor.removeMark(type)
      } else {
        editor.addMark(type, value)
      }
    },
    setMark: (type: string, value: any = true) => {
      editor.addMark(type, value)
    },
    unsetMark: (type: string) => {
      editor.removeMark(type)
    },
    toggleBlock: (type: string) => {
      const { selection } = editor
      if (!selection) return

      const paragraphType = editor.getType('p') || 'p'
      const blocks = Array.from(
        Editor.nodes(editor as any, {
          at: selection,
          mode: 'lowest',
          match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
        }),
      ) as Array<[AnyObject, number[]]>

      if (!blocks.length) return

      const isActive = blocks.every(([node]) => node.type === type)

      Transforms.setNodes(
        editor as any,
        { type: isActive ? paragraphType : type },
        {
          match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
        },
      )
    },
    setBlock: (type: string) => {
      Transforms.setNodes(
        editor as any,
        { type },
        {
          match: (node: any) => Element.isElement(node) && Editor.isBlock(editor as any, node),
        },
      )
    },
    focus: () => DOMEditor.focus(editor as any),
    insertNodes: (nodes: any, options?: AnyObject) =>
      Transforms.insertNodes(editor as any, nodes, options as any),
    setNodes: (props: AnyObject, options?: AnyObject) =>
      Transforms.setNodes(editor as any, props, options as any),
    unsetNodes: (props: string | string[], options?: AnyObject) =>
      Transforms.unsetNodes(editor as any, props, options as any),
    removeNodes: (options?: AnyObject) => Transforms.removeNodes(editor as any, options as any),
    /**
     * Inserts a block right after the block containing the selection, or at
     * the end of the document when there is no selection.
     */
    insertBlock: (node: any, options: { select?: boolean } = {}) => {
      const blockPath = editor.selection ? editor.selection.anchor.path.slice(0, 1) : undefined
      const at = blockPath ? [blockPath[0] + 1] : [editor.children.length]

      Transforms.insertNodes(editor as any, node, { at, select: options.select ?? false })

      // Keep a paragraph after trailing void blocks so the caret has somewhere to go.
      return at
    },
    /**
     * Replaces the whole document through operations, so the change is part of
     * the undo history and the selection is reset safely.
     */
    setValue: (value: any[]) => {
      const next = value.length
        ? value
        : [{ type: editor.getType('p') || 'p', children: [{ text: '' }] }]

      Editor.withoutNormalizing(editor as any, () => {
        Transforms.deselect(editor as any)
        for (let i = editor.children.length - 1; i >= 0; i--) {
          Transforms.removeNodes(editor as any, { at: [i] })
        }
        Transforms.insertNodes(editor as any, next as any, { at: [0] })
      })
    },
  }
}

export function getElementPlugin(
  editor: PlateEditor,
  element: AnyObject | undefined | null,
): PlatePlugin | undefined {
  if (!element) return undefined
  const type = element.type
  if (type == null) return undefined

  const key = editor.meta?.pluginCache?.node?.types?.[type] ?? type
  return editor.plugins?.[key] ?? Object.values(editor.plugins ?? {}).find((plugin) => plugin.node?.type === type)
}

export interface WithPlateOptions {
  id?: string
  plugins?: PlatePlugin[]
  value?: any[] | null
}

/**
 * Applies the Plate-style plugin architecture to a Slate editor. This is the
 * Vue counterpart of Plate's `withPlate`.
 */
export function withPlate<T extends PlateEditor>(editor: T, options: WithPlateOptions = {}): T {
  const e = editor as PlateEditor

  e.id = options.id ?? e.id ?? nextId()
  e.plugins = {}
  e.meta = {
    pluginList: [],
    pluginCache: {
      node: { isLeaf: [], isElement: [], types: {} },
      render: { aboveEditable: [], beforeEditable: [], afterEditable: [], aboveSlate: [] },
      decorate: [],
      shortcuts: [],
    },
  }

  e.api = createDefaultApi(e)
  e.transforms = createDefaultTransforms(e)
  e.tf = e.transforms

  e.getPlugin = (plugin) =>
    typeof plugin === 'string' ? e.plugins[plugin] : plugin
  e.getType = (plugin) => {
    if (typeof plugin === 'string') return e.plugins[plugin]?.node?.type ?? plugin
    return plugin?.node?.type ?? plugin?.key
  }
  e.getOptions = (plugin) => e.getPlugin(plugin)?.options ?? {}
  e.getOption = (plugin, key, ...args) => {
    const options = e.getOptions(plugin)
    if (key in options) return options[key]
    return (e.getPlugin(plugin) as AnyObject)?.selectors?.[key]?.(...args)
  }
  e.setOption = (plugin, key, value) => {
    const target = e.getPlugin(plugin)
    if (!target) return
    target.options[key] = value
  }
  e.setOptions = (plugin, options) => {
    const target = e.getPlugin(plugin)
    if (!target) return
    Object.assign(target.options, options)
  }
  e.getApi = () => e.api
  e.getTransforms = () => e.transforms

  resolvePlugins(e, options.plugins ?? [])

  const baseIsInline = e.isInline.bind(e)
  const baseIsVoid = e.isVoid.bind(e)
  e.isInline = (element) => getElementPlugin(e, element)?.node?.isInline ?? baseIsInline(element)
  e.isVoid = (element) => getElementPlugin(e, element)?.node?.isVoid ?? baseIsVoid(element)

  if (options.value !== undefined && options.value !== null) {
    e.children = options.value
  }

  if (!Array.isArray(e.children) || e.children.length === 0) {
    e.children = [{ type: e.getType('p') || 'p', children: [{ text: '' }] }]
  }

  return editor
}

export interface CreatePlateEditorOptions extends WithPlateOptions {
  editor?: any
}

/**
 * Creates a ready-to-use editor. A Slate editor with DOM + history behavior is
 * expected in `options.editor`; `createPlateEditor` only applies the plugin
 * architecture on top of it.
 */
export function createPlateEditor<T extends PlateEditor>(options: CreatePlateEditorOptions = {}): T {
  const editor = (options.editor ?? ({} as PlateEditor)) as T
  return withPlate(editor, options)
}
