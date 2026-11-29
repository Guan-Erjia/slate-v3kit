<template>
    <Teleport to="body">
        <div v-if="handleVisible" class="block-handle" :style="handleStyle" @mouseenter="cancelHide"
            @mouseleave="scheduleHide">
            <button class="block-handle-button grip" draggable="true" title="Click to select, drag to move"
                @click="selectBlock" @dragstart="onDragStart" @dragend="resetDrag">
                <GripVertical />
            </button>
            <button class="block-handle-button" title="Block menu" @click="toggleMenu">
                <MoreHorizontal />
            </button>
        </div>

        <div v-if="menuOpen" class="block-menu-card" :style="menuStyle" @mousedown.prevent>
            <button class="block-menu-item" type="button" @click="duplicate">
                <Copy /> Duplicate
            </button>
            <button class="block-menu-item" type="button" @click="moveUp">
                <ArrowUp /> Move up
            </button>
            <button class="block-menu-item" type="button" @click="moveDown">
                <ArrowDown /> Move down
            </button>
            <div class="block-menu-divider"></div>
            <button class="block-menu-item danger" type="button" @click="remove">
                <Trash2 /> Delete
            </button>
        </div>

        <div v-if="dropVisible" class="block-drop-line" :style="dropLineStyle"></div>
    </Teleport>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Editor, Element, Node, Path, Transforms } from 'slate'
import { DOMEditor, ELEMENT_TO_NODE } from 'slate-vue3/dom'
import { ArrowDown, ArrowUp, Copy, GripVertical, MoreHorizontal, Trash2 } from 'lucide-vue-next'
import { useEditorRef } from '../plate'

interface HoveredBlock {
    node: any
    path: number[]
    element: HTMLElement
}

const editor = useEditorRef()

const hovered = ref<HoveredBlock | null>(null)
const handleVisible = ref(false)
const handleRect = ref<DOMRect | null>(null)
const menuOpen = ref(false)
const selectedElement = ref<HTMLElement | null>(null)

const dragPath = ref<number[] | null>(null)
const dropIndex = ref<number | null>(null)
const dropVisible = ref(false)
const dropLineStyle = ref({ top: '0px', left: '0px', width: '0px' })

let hideTimer: ReturnType<typeof setTimeout> | null = null

const handleStyle = computed(() => {
    const rect = handleRect.value
    if (!rect) return { top: '-9999px', left: '-9999px' }
    return {
        top: `${rect.top + 2}px`,
        left: `${Math.max(4, rect.left - 52)}px`,
    }
})

const menuStyle = computed(() => {
    const rect = handleRect.value
    if (!rect) return { top: '-9999px', left: '-9999px' }
    return {
        top: `${rect.top + 30}px`,
        left: `${Math.max(4, rect.left - 52)}px`,
    }
})

function cancelHide() {
    if (hideTimer) {
        clearTimeout(hideTimer)
        hideTimer = null
    }
}

function scheduleHide() {
    if (menuOpen.value || dragPath.value) return
    cancelHide()
    hideTimer = setTimeout(() => {
        if (!menuOpen.value && !dragPath.value) {
            handleVisible.value = false
        }
    }, 220)
}

function findTopLevelBlock(target: EventTarget | null): HoveredBlock | null {
    if (!(target instanceof HTMLElement)) return null

    const blockElement = target.closest('[data-slate-node="element"]') as HTMLElement | null
    if (!blockElement) return null

    const node = ELEMENT_TO_NODE.get(blockElement)
    if (!node || !Element.isElement(node)) return null

    let path: number[]
    try {
        path = DOMEditor.findPath(editor as any, node as any)
    } catch {
        return null
    }

    if (path.length !== 1) return null

    return { node, path, element: blockElement }
}

function onMouseMove(event: MouseEvent) {
    const target = event.target
    if (!(target instanceof HTMLElement)) return

    const editable = target.closest('[data-slate-editor]')
    if (!editable) {
        scheduleHide()
        return
    }

    const block = findTopLevelBlock(target)
    if (!block) return

    cancelHide()
    hovered.value = block
    handleRect.value = block.element.getBoundingClientRect()
    handleVisible.value = true
}

function updateHandleRect() {
    if (!hovered.value) return
    handleRect.value = hovered.value.element.getBoundingClientRect()
}

function clearSelectedElement() {
    selectedElement.value?.classList.remove('block-selected')
    selectedElement.value = null
}

function selectBlock() {
    if (!hovered.value) return

    clearSelectedElement()
    Transforms.select(editor as any, Editor.range(editor as any, hovered.value.path))
    selectedElement.value = hovered.value.element
    hovered.value.element.classList.add('block-selected')
    editor.tf.focus?.()
}

function toggleMenu() {
    if (!hovered.value) return
    menuOpen.value = !menuOpen.value
}

function currentPath() {
    return hovered.value?.path ?? null
}

function duplicate() {
    const path = currentPath()
    if (!path) return

    const node = Node.get(editor as any, path)
    const copy = JSON.parse(JSON.stringify(node))

    const stripIds = (value: any) => {
        if (!Element.isElement(value)) return
        delete value.id
        value.children?.forEach((child: any) => stripIds(child))
    }
    stripIds(copy)

    Transforms.insertNodes(editor as any, copy, { at: Path.next(path as any) })
    closeMenu()
}

function moveUp() {
    const path = currentPath()
    if (!path || path[0] === 0) return

    Transforms.moveNodes(editor as any, { at: path, to: [path[0] - 1] })
    closeMenu()
}

function moveDown() {
    const path = currentPath()
    if (!path) return
    if (path[0] >= editor.children.length - 1) return

    Transforms.moveNodes(editor as any, { at: path, to: [path[0] + 1] })
    closeMenu()
}

function remove() {
    const path = currentPath()
    if (!path) return

    Transforms.removeNodes(editor as any, { at: path })
    closeMenu()
}

function closeMenu() {
    menuOpen.value = false
    hovered.value = null
    handleVisible.value = false
}

function onDragStart(event: DragEvent) {
    if (!hovered.value) return

    dragPath.value = hovered.value.path
    menuOpen.value = false
    event.dataTransfer?.setData('text/plain', '')
    if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move'
    }
}

function onDragOver(event: DragEvent) {
    if (!dragPath.value) return

    event.preventDefault()
    if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'move'
    }

    const block = findTopLevelBlock(document.elementFromPoint(event.clientX, event.clientY))
    if (!block) return

    const rect = block.element.getBoundingClientRect()
    const below = event.clientY > rect.top + rect.height / 2

    dropIndex.value = block.path[0] + (below ? 1 : 0)
    dropVisible.value = true
    dropLineStyle.value = {
        top: `${below ? rect.bottom : rect.top}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
    }
}

function onDrop(event: DragEvent) {
    if (!dragPath.value) return

    event.preventDefault()

    const from = dragPath.value
    let to = dropIndex.value

    if (to == null) {
        resetDrag()
        return
    }

    if (from[0] < to) {
        to -= 1
    }

    if (to !== from[0]) {
        Transforms.moveNodes(editor as any, { at: from, to: [to] })
    }

    resetDrag()
}

function resetDrag() {
    dragPath.value = null
    dropIndex.value = null
    dropVisible.value = false
}

function onDocumentMouseDown(event: MouseEvent) {
    const target = event.target
    if (!(target instanceof HTMLElement)) return

    if (target.closest('.block-handle') || target.closest('.block-menu-card')) return
    clearSelectedElement()
    if (!target.closest('[data-slate-editor]')) {
        closeMenu()
    }
}

onMounted(() => {
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mousedown', onDocumentMouseDown, true)
    window.addEventListener('scroll', updateHandleRect, true)
    window.addEventListener('dragover', onDragOver, true)
    window.addEventListener('drop', onDrop, true)
})

onUnmounted(() => {
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mousedown', onDocumentMouseDown, true)
    window.removeEventListener('scroll', updateHandleRect, true)
    window.removeEventListener('dragover', onDragOver, true)
    window.removeEventListener('drop', onDrop, true)
    clearSelectedElement()
    cancelHide()
})
</script>
<style>
.block-handle {
    position: fixed;
    z-index: 55;
    display: flex;
    align-items: center;
    height: 28px;
    padding: 2px;
    border-radius: 5px;
}

.block-handle:hover {
    background: var(--muted);
}

.block-handle-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 24px;
    padding: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--muted-foreground);
    cursor: pointer;
}

.block-handle-button svg {
    width: 15px;
    height: 15px;
}

.block-handle-button:hover {
    background: var(--accent);
    color: var(--foreground);
}

.block-handle-button.grip {
    cursor: grab;
}

.block-handle-button.grip:active {
    cursor: grabbing;
}

.block-menu-card {
    position: fixed;
    z-index: 75;
    min-width: 168px;
    padding: 4px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--background);
    box-shadow: 0 8px 24px oklch(0 0 0 / 0.14);
}

.block-menu-item {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 6px 8px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: var(--foreground);
    font-size: 13px;
    text-align: left;
    cursor: pointer;
}

.block-menu-item svg {
    width: 14px;
    height: 14px;
    color: var(--muted-foreground);
}

.block-menu-item:hover {
    background: var(--accent);
}

.block-menu-item.danger {
    color: #b91c1c;
}

.block-menu-divider {
    height: 1px;
    margin: 4px 2px;
    background: var(--border);
}

.block-drop-line {
    position: fixed;
    z-index: 65;
    height: 2px;
    border-radius: 1px;
    background: var(--brand);
    pointer-events: none;
}

.editable .block-selected {
    outline: 2px solid oklch(0.623 0.214 259.815 / 0.25);
    outline-offset: 2px;
    border-radius: 3px;
}
</style>
