<template>
    <Teleport to="body">
        <div v-if="open" class="inline-menu mention-menu" :style="position" @mousedown.prevent>
            <div class="inline-menu-header">Mention</div>
            <button v-for="(user, index) in filtered" :key="user" class="inline-menu-item"
                :class="{ active: index === activeIndex }" type="button" @mousedown.prevent @click="select(user)">
                <span class="mention-avatar">{{ user.slice(0, 1) }}</span>
                <span class="inline-menu-text">
                    <span class="inline-menu-title">{{ user }}</span>
                    <span class="inline-menu-desc">@{{ user.toLowerCase() }}</span>
                </span>
            </button>
            <div v-if="!filtered.length" class="inline-menu-empty">No users found</div>
        </div>
    </Teleport>
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { Editor, Range, Text, Transforms } from 'slate'
import { useEditorRef, useEditorState } from '../plate'

interface TriggerState {
    query: string
    start: number
    path: number[]
    offset: number
}

const editor = useEditorRef()
const selection = useEditorState((current) => current.selection)

const users = computed<string[]>(() => editor.getOption('mention', 'users') ?? [])
const trigger = shallowRef<TriggerState | null>(null)
const activeIndex = ref(0)
const position = ref({ top: '0px', left: '0px' })

const filtered = computed(() => {
    const query = trigger.value?.query.toLowerCase() ?? ''
    if (!query) return users.value
    return users.value.filter((user) => user.toLowerCase().includes(query))
})

const open = computed(() => !!trigger.value)

watch(
    () => filtered.value.length,
    () => {
        activeIndex.value = 0
    },
)

function getTrigger(): TriggerState | null {
    const { selection: currentSelection } = editor
    if (!currentSelection || !Range.isCollapsed(currentSelection)) return null

    const { path, offset } = currentSelection.anchor
    const [node] = Editor.node(editor as any, path) as [any, number[]]
    if (!Text.isText(node)) return null

    const before = node.text.slice(0, offset)
    const match = before.match(/(?:^|\s)@([^\s@]*)$/)
    if (!match) return null

    const leading = match[0].startsWith('@') ? 0 : 1
    const start = offset - match[0].length + leading

    return { query: match[1], start, path, offset }
}

function updateTrigger() {
    const next = getTrigger()
    const current = trigger.value

    if (
        next?.query === current?.query &&
        next?.start === current?.start &&
        next?.offset === current?.offset &&
        JSON.stringify(next?.path) === JSON.stringify(current?.path)
    ) {
        return
    }

    trigger.value = next
}

function updatePosition() {
    const domSelection = window.getSelection()
    if (!domSelection || domSelection.rangeCount === 0) return

    const rect = domSelection.getRangeAt(0).getBoundingClientRect()
    if (!rect.width && !rect.height) return

    position.value = {
        top: `${rect.bottom + 6}px`,
        left: `${rect.left}px`,
    }
}

watch(selection, () => {
    updateTrigger()
    updatePosition()
}, { flush: 'post' })

watch(open, async (value) => {
    if (!value) return
    await nextTick()
    updatePosition()
})

function close() {
    trigger.value = null
}

function select(user: string) {
    const current = trigger.value
    close()

    if (!current) return

    Transforms.select(editor as any, {
        anchor: { path: current.path, offset: current.start },
        focus: { path: current.path, offset: current.offset },
    })
    Transforms.delete(editor as any)
    ;(editor.tf as any).mention?.insert?.(user)
    editor.tf.focus?.()
}

function onKeyDown(event: KeyboardEvent) {
    if (!open.value) return

    if (event.key === 'ArrowDown') {
        event.preventDefault()
        event.stopImmediatePropagation()
        activeIndex.value = (activeIndex.value + 1) % Math.max(filtered.value.length, 1)
        return
    }

    if (event.key === 'ArrowUp') {
        event.preventDefault()
        event.stopImmediatePropagation()
        activeIndex.value =
            (activeIndex.value - 1 + filtered.value.length) % Math.max(filtered.value.length, 1)
        return
    }

    if (event.key === 'Enter') {
        event.preventDefault()
        event.stopImmediatePropagation()
        const user = filtered.value[activeIndex.value]
        if (user) select(user)
        return
    }

    if (event.key === 'Escape') {
        event.preventDefault()
        event.stopImmediatePropagation()
        close()
    }
}

onMounted(() => {
    window.addEventListener('keydown', onKeyDown, true)
})

onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown, true)
})
</script>
<style>
.mention-menu {
    width: 220px;
}

.mention-avatar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    border-radius: 999px;
    background: var(--muted);
    color: var(--muted-foreground);
    font-size: 11px;
    font-weight: 600;
}
</style>
