import { computed, reactive, ref } from 'vue'
import { discussionsData, type TComment, type TDiscussion } from './uitls'

/**
 * Local in-memory comment store (mock backend). Swap these functions for real
 * API calls when a server exists; the editor only talks to this module.
 */
export const currentUser = ref('You')

export const discussions = reactive<TDiscussion[]>(
  discussionsData.map((discussion) => ({
    ...discussion,
    comments: discussion.comments.map((comment) => ({ ...comment })),
  })),
)

let sequence = 0
const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${(sequence++).toString(36)}`

export const getDiscussion = (id: string) => discussions.find((item) => item.id === id)

export function createDiscussion(text: string, documentContent?: string): TDiscussion {
  const id = uid('d')
  const discussion: TDiscussion = {
    id,
    comments: [],
    createdAt: new Date(),
    documentContent,
    isResolved: false,
    userId: currentUser.value,
  }

  discussions.push(discussion)
  addComment(id, text)

  return getDiscussion(id)!
}

export function addComment(discussionId: string, text: string): TComment | undefined {
  const discussion = getDiscussion(discussionId)
  const content = text.trim()
  if (!discussion || !content) return undefined

  const comment: TComment = {
    id: uid('c'),
    contentRich: content,
    createdAt: new Date(),
    discussionId,
    isEdited: false,
    userId: currentUser.value,
  }
  discussion.comments.push(comment)

  return comment
}

export function resolveDiscussion(id: string) {
  const discussion = getDiscussion(id)
  if (discussion) discussion.isResolved = true
}

export function deleteDiscussion(id: string) {
  const index = discussions.findIndex((item) => item.id === id)
  if (index >= 0) discussions.splice(index, 1)
}

/** Number of comments in discussions that are still open. */
export const openCommentCount = computed(() =>
  discussions
    .filter((discussion) => !discussion.isResolved)
    .reduce((total, discussion) => total + discussion.comments.length, 0),
)
