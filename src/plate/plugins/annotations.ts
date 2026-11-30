import { reactive } from 'vue'
import { Editor, Path, Range, Text, Transforms } from 'slate'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateEditor, PlatePlugin } from '../core/types'
import { KEYS } from './keys'
import CommentLeaf from '../../components/comment/index.vue'
import SuggestionLeaf from '../../components/suggestion/index.vue'
import { createDiscussion, deleteDiscussion, resolveDiscussion } from '../../components/comment/store'

const COMMENT_PREFIX = 'comment_'
const SUGGESTION_PREFIX = 'suggestion_'

const hasKeyWithPrefix = (node: Record<string, any>, prefix: string) =>
  Object.keys(node).some((key) => key.startsWith(prefix))

/** Removes `${prefix}${id}` from every text and drops the base mark when nothing is left. */
function removeAnnotationMarks(editor: PlateEditor, base: string, prefix: string, id: string) {
  const key = `${prefix}${id}`

  editor.tf.unsetNodes(key, {
    at: [],
    match: (node: any) => Text.isText(node) && key in node,
  })
  editor.tf.unsetNodes(base, {
    at: [],
    match: (node: any) => Text.isText(node) && !!node[base] && !hasKeyWithPrefix(node, prefix),
  })
}

// ------------------------------------------------------------------ comments

export const CommentPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.comment,
  node: {
    isLeaf: true,
    isDecoration: true,
    type: KEYS.comment,
    match: (leaf: any) => !!leaf.comment,
  },
  render: { node: CommentLeaf as any },
})
  .extendApi(({ editor }) => ({
    comment: {
      canAdd: () => !!editor.selection && Range.isExpanded(editor.selection),
    },
  }))
  .extendTransforms(({ editor }) => ({
    comment: {
      /** Creates a discussion for the selected text. Returns its id, or `null`. */
      add: (text: string): string | null => {
        const { selection } = editor
        if (!selection || Range.isCollapsed(selection) || !text.trim()) return null

        const discussion = createDiscussion(text, Editor.string(editor as any, selection))
        editor.tf.setMark(KEYS.comment, true)
        editor.tf.setMark(`${COMMENT_PREFIX}${discussion.id}`, true)

        return discussion.id
      },
      /** Marks a discussion as resolved and removes its highlight. */
      resolve: (id: string) => {
        resolveDiscussion(id)
        removeAnnotationMarks(editor, KEYS.comment, COMMENT_PREFIX, id)
      },
      remove: (id: string) => {
        deleteDiscussion(id)
        removeAnnotationMarks(editor, KEYS.comment, COMMENT_PREFIX, id)
      },
    },
  })) as PlatePlugin

// --------------------------------------------------------------- suggestions

type SuggestionType = 'insert' | 'remove'

interface SuggestionData {
  id: string
  type: SuggestionType
  userId: string
  createdAt: number
}

let suggestionSeq = 0
const suggestionId = () => `s${Date.now().toString(36)}${(suggestionSeq++).toString(36)}`

const suggestionEntries = (node: Record<string, any>): SuggestionData[] =>
  Object.entries(node)
    .filter(([key, value]) => key.startsWith(SUGGESTION_PREFIX) && value && typeof value === 'object')
    .map(([, value]) => value as SuggestionData)

const withoutSuggestionMarks = (marks: Record<string, any> | null) =>
  Object.fromEntries(
    Object.entries(marks ?? {}).filter(
      ([key]) => key !== 'suggestion' && !key.startsWith(SUGGESTION_PREFIX),
    ),
  )

/**
 * Suggestion ("track changes") plugin. In suggesting mode typed text is stored
 * as an `insert` suggestion and deleted text is kept as a `remove` suggestion.
 * Each suggestion can then be accepted or rejected from the leaf popover.
 *
 *   editor.tf.suggestion.setSuggesting(true)
 *   editor.tf.suggestion.accept(id) / reject(id)
 */
export const SuggestionPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.suggestion,
  node: {
    isLeaf: true,
    isDecoration: true,
    type: KEYS.suggestion,
    match: (leaf: any) => !!leaf.suggestion,
  },
  options: { userId: 'You' },
  render: { node: SuggestionLeaf as any },
  extendEditor: ({ editor, getOption }) => {
    const state = reactive({ isSuggesting: false })
    ;(editor as any).suggestionState = state

    const userId = () => (getOption('userId') as string) ?? 'You'
    const create = (type: SuggestionType): SuggestionData => ({
      id: suggestionId(),
      type,
      userId: userId(),
      createdAt: Date.now(),
    })

    const isOwnInsert = (node: Record<string, any>) =>
      suggestionEntries(node).some((entry) => entry.type === 'insert' && entry.userId === userId())
    const isRemoved = (node: Record<string, any>) =>
      suggestionEntries(node).some((entry) => entry.type === 'remove')

    /** Texts of a range together with the part of each text covered by the range. */
    const textParts = (range: Range) => {
      const parts: Array<{ node: any; path: Path; range: Range }> = []

      for (const [node, path] of Editor.nodes(editor as any, {
        at: range,
        match: (candidate) => Text.isText(candidate),
      })) {
        const part = Range.intersection(range, Editor.range(editor as any, path))
        if (part && !Range.isCollapsed(part)) parts.push({ node, path, range: part })
      }

      return parts
    }

    /** A remove suggestion of the current user right next to `range`, so deletions merge. */
    const adjacentRemoval = (range: Range): SuggestionData | undefined => {
      const points = [
        Editor.after(editor as any, Range.end(range), { distance: 1 }),
        Editor.before(editor as any, Range.start(range), { distance: 1 }),
      ]

      for (const point of points) {
        if (!point) continue
        const [leaf] = Editor.leaf(editor as any, point)
        const found = suggestionEntries(leaf).find(
          (entry) => entry.type === 'remove' && entry.userId === userId(),
        )
        if (found) return found
      }

      return undefined
    }

    /** Turns the text of `range` into a remove suggestion (own inserts are dropped for real). */
    const markRemoval = (range: Range) => {
      const data = adjacentRemoval(range) ?? create('remove')
      const key = `${SUGGESTION_PREFIX}${data.id}`

      Editor.withoutNormalizing(editor as any, () => {
        for (const part of textParts(range).reverse()) {
          if (isOwnInsert(part.node)) {
            Transforms.delete(editor as any, { at: part.range })
          } else if (!isRemoved(part.node)) {
            Transforms.setNodes(
              editor as any,
              { suggestion: true, [key]: data },
              { at: part.range, match: (node) => Text.isText(node), split: true },
            )
          }
        }
      })
    }

    const baseInsertText = editor.insertText
    editor.insertText = (text: string, options?: any) => {
      const { selection } = editor
      if (!state.isSuggesting || !selection) return baseInsertText(text, options)

      if (Range.isExpanded(selection)) {
        markRemoval(selection)
        Transforms.collapse(editor as any, { edge: 'end' })
      }

      const current = (Editor.marks(editor as any) ?? {}) as Record<string, any>
      if (!isOwnInsert(current) || isRemoved(current)) {
        const data = create('insert')
        editor.marks = {
          ...withoutSuggestionMarks(current),
          suggestion: true,
          [`${SUGGESTION_PREFIX}${data.id}`]: data,
        }
      }

      return baseInsertText(text, options)
    }

    const baseDeleteFragment = editor.deleteFragment
    editor.deleteFragment = (direction?: any) => {
      const { selection } = editor
      if (!state.isSuggesting || !selection || Range.isCollapsed(selection)) {
        return baseDeleteFragment(direction)
      }

      markRemoval(selection)
      Transforms.collapse(editor as any, { edge: 'end' })
    }

    const deleteByUnit = (reverse: boolean, unit: any, fallback: (unit: any) => void) => {
      const { selection } = editor
      if (!state.isSuggesting || !selection || Range.isExpanded(selection)) return fallback(unit)

      let point = selection.anchor

      // Skip text that is already marked as removed, so repeated key presses keep going.
      for (let guard = 0; guard < 200; guard++) {
        const next = reverse
          ? Editor.before(editor as any, point, { unit })
          : Editor.after(editor as any, point, { unit })
        if (!next) return

        const range: Range = reverse ? { anchor: next, focus: point } : { anchor: point, focus: next }

        // Crossing a block boundary: keep the native behaviour (merge blocks).
        if (Editor.string(editor as any, range) === '') return fallback(unit)

        const parts = textParts(range)
        if (parts.every((part) => isRemoved(part.node))) {
          point = next
          continue
        }

        markRemoval(range)
        Transforms.select(editor as any, reverse ? Range.start(range) : Range.end(range))
        return
      }
    }

    const baseDeleteBackward = editor.deleteBackward
    editor.deleteBackward = (unit: any) => deleteByUnit(true, unit, baseDeleteBackward)

    const baseDeleteForward = editor.deleteForward
    editor.deleteForward = (unit: any) => deleteByUnit(false, unit, baseDeleteForward)

    return editor
  },
})
  .extendApi(({ editor }) => ({
    suggestion: {
      isSuggesting: (): boolean => !!(editor as any).suggestionState?.isSuggesting,
    },
  }))
  .extendTransforms(({ editor }) => {
    const resolve = (id: string, accept: boolean) => {
      const key = `${SUGGESTION_PREFIX}${id}`
      const entries = Array.from(
        Editor.nodes(editor as any, {
          at: [],
          match: (node) => Text.isText(node) && key in node,
        }),
      ) as Array<[any, Path]>

      Editor.withoutNormalizing(editor as any, () => {
        for (const [node, path] of entries.reverse()) {
          const type = (node[key] as SuggestionData).type
          const dropText = accept ? type === 'remove' : type === 'insert'

          if (dropText) Transforms.removeNodes(editor as any, { at: path })
          else Transforms.unsetNodes(editor as any, key, { at: path })
        }
      })

      editor.tf.unsetNodes('suggestion', {
        at: [],
        match: (node: any) =>
          Text.isText(node) && !!node.suggestion && !hasKeyWithPrefix(node, SUGGESTION_PREFIX),
      })
    }

    return {
      suggestion: {
        setSuggesting: (value: boolean) => {
          const state = (editor as any).suggestionState
          if (state) state.isSuggesting = value
        },
        accept: (id: string) => resolve(id, true),
        reject: (id: string) => resolve(id, false),
      },
    }
  }) as PlatePlugin

export const AnnotationKit = createPlatePlugin({
  key: 'annotationKit',
  plugins: [CommentPlugin, SuggestionPlugin],
})
