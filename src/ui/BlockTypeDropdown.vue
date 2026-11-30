<template>
    <ElPopover v-model:visible="open" trigger="click" :width="260" placement="bottom-start" :show-arrow="false"
        popper-class="turn-into-popper">
        <template #reference>
            <span class="turn-into-trigger">
                <button class="toolbar-button toolbar-dropdown-button" type="button" title="Turn into">
                    <span>{{ selectedItem.label }}</span>
                    <ChevronDown class="dropdown-chevron" />
                </button>
            </span>
        </template>

        <div class="turn-into-menu">
            <div class="turn-into-header">Turn into</div>
            <button v-for="item in items" :key="item.value" class="turn-into-item"
                :class="{ active: value === item.value }" type="button" @click="select(item)">
                <component :is="item.icon" class="turn-into-icon" />
                <span class="turn-into-label">{{ item.label }}</span>
                <Check v-if="value === item.value" class="turn-into-check" />
            </button>
        </div>
    </ElPopover>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { Editor, Element } from 'slate'
import { ElMessage, ElPopover } from 'element-plus'
import {
    Check,
    ChevronDown,
    ChevronRight,
    Code2,
    Columns3,
    FileCode,
    Heading1,
    Heading2,
    Heading3,
    Heading4,
    Heading5,
    Heading6,
    List,
    ListOrdered,
    Pilcrow,
    Quote,
    Square,
} from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

interface TurnIntoItem {
    value: string
    label: string
    icon: any
}

const editor = useEditorRef()
const open = ref(false)

const items: TurnIntoItem[] = [
    { value: 'p', label: 'Text', icon: Pilcrow },
    { value: 'h1', label: 'Heading 1', icon: Heading1 },
    { value: 'h2', label: 'Heading 2', icon: Heading2 },
    { value: 'h3', label: 'Heading 3', icon: Heading3 },
    { value: 'h4', label: 'Heading 4', icon: Heading4 },
    { value: 'h5', label: 'Heading 5', icon: Heading5 },
    { value: 'h6', label: 'Heading 6', icon: Heading6 },
    { value: 'bulleted', label: 'Bulleted list', icon: List },
    { value: 'numbered', label: 'Numbered list', icon: ListOrdered },
    { value: 'todo', label: 'To-do list', icon: Square },
    { value: 'toggle', label: 'Toggle list', icon: ChevronRight },
    { value: 'code', label: 'Code', icon: FileCode },
    { value: 'codeDrawing', label: 'Code Drawing', icon: Code2 },
    { value: 'quote', label: 'Quote', icon: Quote },
    { value: 'threeColumns', label: '3 columns', icon: Columns3 },
]

function getBlock(editorRef: any) {
    const { selection } = editorRef
    if (!selection) return undefined

    return Editor.nodes(editorRef, {
        at: selection,
        mode: 'lowest',
        match: (node: any) => Element.isElement(node) && Editor.isBlock(editorRef, node),
    }).next().value as any
}

const blockType = useEditorState((current) => getBlock(current)?.[0]?.type ?? 'p')
const listStyle = useEditorState((current) => getBlock(current)?.[0]?.listStyleType ?? '')

const value = computed(() => {
    if (blockType.value === 'p' && listStyle.value) {
        if (listStyle.value === 'todo') return 'todo'
        if (listStyle.value === 'decimal') return 'numbered'
        return 'bulleted'
    }
    if (blockType.value === 'column_group') return 'threeColumns'
    return blockType.value || 'p'
})

const selectedItem = computed(
    () => items.find((item) => item.value === value.value) ?? items[0],
)

const select = (item: TurnIntoItem) => {
    open.value = false
    const tf = editor.tf as any

    switch (item.value) {
        case 'p':
            tf.list?.clear?.()
            tf.setBlock('p')
            break
        case 'bulleted':
            tf.list?.setBulleted?.()
            break
        case 'numbered':
            tf.list?.setNumbered?.()
            break
        case 'todo':
            tf.list?.setTodo?.()
            break
        case 'toggle':
            tf.toggleNode?.insert?.()
            break
        case 'code':
            tf.codeBlock?.insert?.()
            break
        case 'codeDrawing':
            ElMessage.info('Code Drawing 尚未实现')
            return
        case 'quote':
            tf.setBlock('blockquote')
            break
        case 'threeColumns':
            tf.column_group?.insert?.(3)
            break
        default:
            tf.setBlock(item.value)
            break
    }

    editor.tf.focus?.()
}
</script>
<style>
.turn-into-popper.el-popover {
    padding: 4px;
}

.turn-into-trigger {
    display: inline-flex;
}

.turn-into-trigger .toolbar-dropdown-button {
    min-width: 125px;
    gap: 6px;
    justify-content: space-between;
    padding-inline: 8px;
}

.turn-into-menu {
    display: flex;
    flex-direction: column;
}

.turn-into-header {
    padding: 6px 8px;
    color: var(--muted-foreground);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.02em;
}

.turn-into-item {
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

.turn-into-item:hover,
.turn-into-item.active {
    background: var(--accent);
}

.turn-into-icon {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    color: var(--muted-foreground);
}

.turn-into-label {
    flex: 1 1 auto;
    font-size: 13px;
}

.turn-into-check {
    width: 15px;
    height: 15px;
    color: var(--foreground);
}
</style>
