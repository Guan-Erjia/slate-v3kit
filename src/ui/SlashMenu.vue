<template>
    <Teleport to="body">
        <div v-if="open" class="inline-menu slash-menu" :style="position" @mousedown.prevent>
            <div class="inline-menu-header">Basic blocks</div>
            <button v-for="(item, index) in filtered" :key="item.key" class="inline-menu-item"
                :class="{ active: index === activeIndex }" type="button" @mousedown.prevent @click="select(item)">
                <component :is="item.icon" class="inline-menu-icon" />
                <span class="inline-menu-text">
                    <span class="inline-menu-title">{{ item.title }}</span>
                    <span class="inline-menu-desc">{{ item.desc }}</span>
                </span>
            </button>
            <div v-if="!filtered.length" class="inline-menu-empty">No results</div>
        </div>
    </Teleport>
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { Editor, Range, Text, Transforms } from 'slate'
import {
    BookMarked,
    Calendar,
    CheckSquare,
    ChevronRight,
    Code,
    Columns2,
    Heading1,
    Heading2,
    Heading3,
    Lightbulb,
    List,
    ListOrdered,
    Minus,
    Quote,
    Radical,
    Sigma,
    Table,
    Type,
} from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

interface SlashItem {
    key: string
    title: string
    desc: string
    icon: any
}

interface TriggerState {
    query: string
    start: number
    path: number[]
    offset: number
}

const editor = useEditorRef()
const selection = useEditorState((current) => current.selection)

const trigger = shallowRef<TriggerState | null>(null)
const activeIndex = ref(0)
const position = ref({ top: '0px', left: '0px' })

const items: SlashItem[] = [
    { key: 'p', title: 'Paragraph', desc: 'Plain text block', icon: Type },
    { key: 'h1', title: 'Heading 1', desc: 'Large section heading', icon: Heading1 },
    { key: 'h2', title: 'Heading 2', desc: 'Medium section heading', icon: Heading2 },
    { key: 'h3', title: 'Heading 3', desc: 'Small section heading', icon: Heading3 },
    { key: 'bulleted', title: 'Bulleted list', desc: 'Unordered list', icon: List },
    { key: 'numbered', title: 'Numbered list', desc: 'Ordered list', icon: ListOrdered },
    { key: 'todo', title: 'Todo list', desc: 'Checklist item', icon: CheckSquare },
    { key: 'quote', title: 'Blockquote', desc: 'Quoted content', icon: Quote },
    { key: 'code', title: 'Code block', desc: 'Code with monospace', icon: Code },
    { key: 'table', title: 'Table', desc: '3×3 table', icon: Table },
    { key: 'callout', title: 'Callout', desc: 'Highlighted note block', icon: Lightbulb },
    { key: 'toggle', title: 'Toggle', desc: 'Collapsible block', icon: ChevronRight },
    { key: 'columns', title: '2 columns', desc: 'Two-column layout', icon: Columns2 },
    { key: 'divider', title: 'Divider', desc: 'Horizontal rule', icon: Minus },
    { key: 'date', title: 'Date', desc: 'Inline date picker', icon: Calendar },
    { key: 'equation', title: 'Equation', desc: 'Block TeX equation', icon: Sigma },
    { key: 'inlineEquation', title: 'Inline equation', desc: 'Inline TeX equation', icon: Radical },
    { key: 'footnote', title: 'Footnote', desc: 'Reference and definition', icon: BookMarked },
]

const filtered = computed(() => {
    const query = trigger.value?.query.toLowerCase() ?? ''
    if (!query) return items
    return items.filter(
        (item) =>
            item.title.toLowerCase().includes(query) ||
            item.key.toLowerCase().includes(query),
    )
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
    const match = before.match(/(?:^|\s)\/([^\s/]*)$/)
    if (!match) return null

    const leading = match[0].startsWith('/') ? 0 : 1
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

function apply(item: SlashItem) {
    switch (item.key) {
        case 'bulleted':
            ;(editor.tf as any).list?.toggleBulleted?.()
            break
        case 'numbered':
            ;(editor.tf as any).list?.toggleNumbered?.()
            break
        case 'todo':
            ;(editor.tf as any).list?.toggleTodo?.()
            break
        case 'code':
            ;(editor.tf as any).codeBlock?.insert?.()
            break
        case 'table':
            ;(editor.tf as any).table?.insertTable?.()
            break
        case 'callout':
            ;(editor.tf as any).callout?.insert?.()
            break
        case 'toggle':
            ;(editor.tf as any).toggleNode?.insert?.()
            break
        case 'columns':
            ;(editor.tf as any).column_group?.insert?.()
            break
        case 'divider':
            ;(editor.tf as any).hr?.insert?.()
            break
        case 'date':
            ;(editor.tf as any).date?.insert?.()
            break
        case 'equation':
            ;(editor.tf as any).equation?.insert?.()
            break
        case 'inlineEquation':
            ;(editor.tf as any).inline_equation?.insert?.()
            break
        case 'footnote':
            ;(editor.tf as any).footnote?.insert?.()
            break
        default:
            editor.tf.setBlock(item.key)
            break
    }

    editor.tf.focus?.()
}

function select(item: SlashItem) {
    const current = trigger.value
    close()

    if (!current) return

    Transforms.select(editor as any, {
        anchor: { path: current.path, offset: current.start },
        focus: { path: current.path, offset: current.offset },
    })
    Transforms.delete(editor as any)
    apply(item)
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
        const item = filtered.value[activeIndex.value]
        if (item) select(item)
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
.inline-menu {
    position: fixed;
    z-index: 80;
    width: 260px;
    max-height: 320px;
    overflow-y: auto;
    padding: 4px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--background);
    box-shadow: 0 8px 24px oklch(0 0 0 / 0.14);
}

.inline-menu-header {
    padding: 6px 8px;
    color: var(--muted-foreground);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}

.inline-menu-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 7px 8px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: var(--foreground);
    text-align: left;
    cursor: pointer;
}

.inline-menu-item:hover,
.inline-menu-item.active {
    background: var(--accent);
}

.inline-menu-icon {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    color: var(--muted-foreground);
}

.inline-menu-text {
    display: flex;
    flex-direction: column;
    gap: 1px;
}

.inline-menu-title {
    font-size: 13px;
    font-weight: 500;
}

.inline-menu-desc {
    color: var(--muted-foreground);
    font-size: 11px;
}

.inline-menu-empty {
    padding: 12px 8px;
    color: var(--muted-foreground);
    font-size: 13px;
}
</style>
