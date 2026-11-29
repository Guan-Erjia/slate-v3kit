<template>
    <Teleport to="body">
        <div v-if="visible" class="floating-toolbar" :style="position">
            <template v-if="!linkMode">
                <button class="floating-button" :class="{ active: bold }" title="Bold" @mousedown.prevent
                    @click="toggle('bold')">
                    <strong>B</strong>
                </button>
                <button class="floating-button" :class="{ active: italic }" title="Italic" @mousedown.prevent
                    @click="toggle('italic')">
                    <em>I</em>
                </button>
                <button class="floating-button" :class="{ active: underline }" title="Underline" @mousedown.prevent
                    @click="toggle('underline')">
                    <u>U</u>
                </button>
                <button class="floating-button" :class="{ active: strikethrough }" title="Strikethrough"
                    @mousedown.prevent @click="toggle('strikethrough')">
                    <s>S</s>
                </button>
                <span class="floating-divider"></span>
                <button class="floating-button" :class="{ active: code }" title="Inline code" @mousedown.prevent
                    @click="toggle('code')">
                    <span style="font-family: var(--font-mono); font-size: 12px;">&lt;/&gt;</span>
                </button>
                <button class="floating-button" :class="{ active: linkActive }" title="Link" @mousedown.prevent
                    @click="openLink">
                    <LinkIcon />
                </button>
            </template>

            <div v-else class="floating-link">
                <input ref="inputRef" v-model="url" class="floating-input" placeholder="https://example.com"
                    @keydown.enter.prevent="applyLink" @keydown.esc.prevent="cancelLink" />
                <button class="floating-button" title="Apply" @mousedown.prevent @click="applyLink">
                    <Check />
                </button>
                <button class="floating-button" title="Remove link" @mousedown.prevent @click="removeLink">
                    <X />
                </button>
            </div>
        </div>
    </Teleport>
</template>
<script setup lang="ts">
import { computed, nextTick, onUpdated, ref, watch } from 'vue'
import { useFocused } from 'slate-vue3'
import { Range, Transforms } from 'slate'
import { Check, Link as LinkIcon, X } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()
const focused = useFocused()
const selection = useEditorState((current) => current.selection)

const bold = useEditorState((current) => current.api.isMarkActive('bold'))
const italic = useEditorState((current) => current.api.isMarkActive('italic'))
const underline = useEditorState((current) => current.api.isMarkActive('underline'))
const strikethrough = useEditorState((current) => current.api.isMarkActive('strikethrough'))
const code = useEditorState((current) => current.api.isMarkActive('code'))
const linkActive = useEditorState((current) => current.api.link?.isActive() ?? false)

const position = ref({ top: '0px', left: '0px' })
const hasRect = ref(false)

const linkMode = ref(false)
const url = ref('')
const savedSelection = ref<any>(null)
const inputRef = ref<HTMLInputElement | null>(null)

const visible = computed(() => {
    if (linkMode.value) return !!savedSelection.value
    return (
        focused.value &&
        !!selection.value &&
        !Range.isCollapsed(selection.value) &&
        hasRect.value
    )
})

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

const openLink = async () => {
    savedSelection.value = editor.selection
    url.value = editor.api.link?.getUrl?.() ?? ''
    linkMode.value = true
    await nextTick()
    inputRef.value?.focus()
}

const restoreSelection = () => {
    if (savedSelection.value) {
        Transforms.select(editor as any, savedSelection.value)
    }
}

const closeLink = () => {
    linkMode.value = false
    savedSelection.value = null
    url.value = ''
}

const applyLink = () => {
    restoreSelection()

    if (url.value.trim()) {
        editor.tf.link?.insert(url.value.trim())
    } else {
        editor.tf.link?.remove()
    }

    closeLink()
}

const removeLink = () => {
    restoreSelection()
    editor.tf.link?.remove()
    closeLink()
}

const cancelLink = () => {
    closeLink()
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

.floating-button svg {
    width: 14px;
    height: 14px;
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

.floating-link {
    display: flex;
    align-items: center;
    gap: 4px;
}

.floating-input {
    width: 220px;
    height: 26px;
    padding: 0 8px;
    border: 1px solid var(--border);
    border-radius: 5px;
    background: var(--background);
    color: var(--foreground);
    font-size: 12px;
    outline: none;
}
</style>
