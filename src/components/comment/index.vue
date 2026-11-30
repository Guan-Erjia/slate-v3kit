<template>
    <span ref="rootRef" :class="['comment', attributes?.class]" :style="attributes?.style">
        <slot></slot>
        <Teleport v-if="active && threads.length" to="body">
            <div class="comment-content" :style="popoverStyle" v-bind="popoverEvents">
                <div v-for="thread in threads" :key="thread.id" class="comment-thread">
                    <div v-for="item in thread.comments" :key="item.id" class="comment-item">
                        <div class="comment-item-header">
                            <img class="comment-avatar"
                                :src="`https://api.dicebear.com/9.x/glass/svg?seed=${item.userId}`" alt="">
                            <span class="comment-name">{{ item.userId }}</span>
                            <span class="comment-time">{{ formatTimeAgo(item.createdAt) }}</span>
                        </div>
                        <p class="comment-text">{{ item.contentRich }}</p>
                    </div>

                    <div class="comment-actions">
                        <input v-model="drafts[thread.id]" class="comment-input" placeholder="Reply..."
                            @keydown.enter.prevent="reply(thread.id)" />
                        <button class="comment-button" type="button" @click="reply(thread.id)">Reply</button>
                        <button class="comment-button" type="button" @click="resolve(thread.id)">Resolve</button>
                    </div>
                </div>
            </div>
        </Teleport>
    </span>
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue'
import type { PlateEditor } from '../../plate/core/types'
import { addComment, getDiscussion } from './store'
import { formatTimeAgo, useLeafPopover } from '../leaf-popover'

const props = defineProps<{
    editor: PlateEditor
    leaf: Record<string, any>
    text?: Record<string, any>
    plugin?: unknown
    leafPosition?: unknown
    attributes?: Record<string, any>
}>()

const { rootRef, active, popoverStyle, popoverEvents } = useLeafPopover(() => props.text)

const drafts = reactive<Record<string, string>>({})

const threads = computed(() =>
    Object.keys(props.leaf)
        .filter((key) => key.startsWith('comment_'))
        .map((key) => getDiscussion(key.slice('comment_'.length)))
        .filter((discussion) => !!discussion && !discussion.isResolved) as NonNullable<
            ReturnType<typeof getDiscussion>
        >[],
)

const reply = (id: string) => {
    if (addComment(id, drafts[id] ?? '')) drafts[id] = ''
}

const resolve = (id: string) => {
    props.editor.tf.comment.resolve(id)
}
</script>

<style scoped>
.comment {
    background-color: #facc1521;
    border-bottom: 2px solid #facc155c;
}

.comment-content {
    z-index: 100;
    box-sizing: border-box;
    width: 340px;
    max-height: 360px;
    overflow-y: auto;
    padding: 12px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background-color: var(--background);
    box-shadow: 0 8px 24px oklch(0 0 0 / 0.14);
    line-height: 1;
}

.comment-thread+.comment-thread {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
}

.comment-item+.comment-item {
    margin-top: 10px;
}

.comment-item-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
}

.comment-avatar {
    width: 20px;
    height: 20px;
    border-radius: 100%;
}

.comment-name {
    font-size: 14px;
    font-weight: 600;
}

.comment-time {
    color: var(--muted-foreground);
    font-size: 12px;
}

.comment-text {
    margin: 0;
    padding-left: 28px;
    font-size: 14px;
    line-height: 150%;
}

.comment-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 10px;
}

.comment-input {
    flex: 1 1 auto;
    min-width: 0;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: transparent;
    color: var(--foreground);
    font: inherit;
    font-size: 13px;
    outline: none;
}

.comment-input:focus {
    border-color: var(--ring);
}

.comment-button {
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: transparent;
    color: var(--foreground);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
}

.comment-button:hover {
    background: var(--accent);
}
</style>
