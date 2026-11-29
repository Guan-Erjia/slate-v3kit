<template>
    <Teleport to="body">
        <div v-if="visible" class="floating-toolbar" :style="position" @mousedown.prevent>
            <button class="floating-button" :class="{ active: bold }" title="Bold" @click="toggle('bold')">
                <strong>B</strong>
            </button>
            <button class="floating-button" :class="{ active: italic }" title="Italic" @click="toggle('italic')">
                <em>I</em>
            </button>
            <button class="floating-button" :class="{ active: underline }" title="Underline" @click="toggle('underline')">
                <u>U</u>
            </button>
            <button class="floating-button" :class="{ active: strikethrough }" title="Strikethrough"
                @click="toggle('strikethrough')">
                <s>S</s>
            </button>
            <span class="floating-divider"></span>
            <button class="floating-button" :class="{ active: code }" title="Inline code" @click="toggle('code')">
                <span style="font-family: var(--font-mono); font-size: 12px;">&lt;/&gt;</span>
            </button>
        </div>
    </Teleport>
</template>
<script setup lang="ts">
import { computed, onUpdated, ref, watch } from 'vue'
import { useFocused } from 'slate-vue3'
import { Range } from 'slate'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()
const focused = useFocused()
const selection = useEditorState((current) => current.selection)

const bold = useEditorState((current) => current.api.isMarkActive('bold'))
const italic = useEditorState((current) => current.api.isMarkActive('italic'))
const underline = useEditorState((current) => current.api.isMarkActive('underline'))
const strikethrough = useEditorState((current) => current.api.isMarkActive('strikethrough'))
const code = useEditorState((current) => current.api.isMarkActive('code'))

const position = ref({ top: '0px', left: '0px' })
const hasRect = ref(false)

const visible = computed(
    () =>
        focused.value &&
        !!selection.value &&
        !Range.isCollapsed(selection.value) &&
        hasRect.value,
)

const updatePosition = () => {
    const domSelection = window.getSelection()
    if (!domSelection || domSelection.rangeCount === 0) {
        hasRect.value = false
        return
    }

    const range = domSelection.getRangeAt(0)
    const rect = range.getBoundingClientRect()

    if (range.collapsed || (!rect.width && !rect.height)) {
        hasRect.value = false
        return
    }

    hasRect.value = true
    const nextTop = `${rect.top - 44}px`
    const nextLeft = `${rect.left + rect.width / 2}px`

    if (position.value.top !== nextTop || position.value.left !== nextLeft) {
        position.value = { top: nextTop, left: nextLeft }
    }
}

watch(selection, updatePosition, { flush: 'post' })
onUpdated(updatePosition)

const toggle = (type: string) => {
    editor.tf.toggleMark(type)
    updatePosition()
}
</script>
<style>
.floating-toolbar {
    position: fixed;
    z-index: 60;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--background);
    box-shadow: 0 4px 16px oklch(0 0 0 / 0.12);
    transform: translateX(-50%);
}

.floating-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: var(--foreground);
    font-size: 13px;
    cursor: pointer;
}

.floating-button:hover {
    background: var(--muted);
}

.floating-button.active {
    background: var(--accent);
}

.floating-divider {
    width: 1px;
    height: 18px;
    margin: 0 4px;
    background: var(--border);
}
</style>
