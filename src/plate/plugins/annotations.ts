import { h, type FunctionalComponent } from 'vue'
import { createPlatePlugin } from '../core/create-plugin'
import type { PlateLeafProps } from '../core/types'
import { mergeStyle } from '../core/utils'
import { KEYS } from './keys'
import CommentLeaf from '../../components/comment/index.vue'

export const SuggestionLeaf: FunctionalComponent<PlateLeafProps> = (props, { slots }) => {
  const leaf = props.leaf as any
  const attributes = props.attributes ?? {}
  const metaKey = Object.keys(leaf).find((key) => key.startsWith('suggestion_'))
  const suggestionType = metaKey ? leaf[metaKey]?.type : undefined
  const isRemove = suggestionType === 'remove'

  return h(
    'span',
    {
      ...attributes,
      class: ['suggestion', attributes.class],
      style: mergeStyle(attributes.style, isRemove
        ? { backgroundColor: '#fee2e2', color: '#b91c1c' }
        : { backgroundColor: '#d1fae5', color: '#047857' }),
    },
    slots.default?.(),
  )
}

export const CommentPlugin = createPlatePlugin({
  key: KEYS.comment,
  node: {
    isLeaf: true,
    isDecoration: true,
    type: KEYS.comment,
    match: (leaf: any) => !!leaf.comment,
  },
  render: { node: CommentLeaf as any },
})

export const SuggestionPlugin = createPlatePlugin({
  key: KEYS.suggestion,
  node: {
    isLeaf: true,
    isDecoration: true,
    type: KEYS.suggestion,
    match: (leaf: any) => !!leaf.suggestion,
  },
  render: { node: SuggestionLeaf as any },
})

export const AnnotationKit = createPlatePlugin({
  key: 'annotationKit',
  plugins: [CommentPlugin, SuggestionPlugin],
})
