<template>
    <div class="font-size-control">
        <button class="toolbar-button" type="button" title="Decrease font size" :disabled="disabled" @click="change(-1)">
            <Minus />
        </button>
        <input v-model="inputValue" class="font-size-input" type="text" inputmode="numeric" :disabled="disabled"
            @focus="onFocus" @blur="commit" @keydown.enter.prevent="commit" @keydown.esc.prevent="cancel" />
        <button class="toolbar-button" type="button" title="Increase font size" :disabled="disabled" @click="change(1)">
            <Plus />
        </button>
    </div>
</template>
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Editor, Element } from 'slate'
import { Minus, Plus } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.selection)
const markSize = useEditorState((current) => current.api.getMark?.('fontSize') as string | undefined)

const blockType = useEditorState((current) => {
    const { selection } = current
    if (!selection) return 'p'

    const entry = Editor.nodes(current as any, {
        at: selection,
        mode: 'lowest',
        match: (node: any) => Element.isElement(node) && Editor.isBlock(current as any, node),
    }).next().value as any

    return entry?.[0]?.type ?? 'p'
})

const BLOCK_FONT_SIZE: Record<string, number> = {
    h1: 36,
    h2: 24,
    h3: 20,
    h4: 18,
    h5: 18,
    h6: 16,
}

const displaySize = computed(() => {
    if (markSize.value) {
        const parsed = Number.parseInt(markSize.value, 10)
        if (parsed) return parsed
    }

    return BLOCK_FONT_SIZE[blockType.value] ?? 16
})

const inputValue = ref(String(displaySize.value))
const isFocused = ref(false)

watch(
    displaySize,
    (value) => {
        if (!isFocused.value) {
            inputValue.value = String(value)
        }
    },
    { immediate: true },
)

const apply = (value: number) => {
    const next = Math.min(Math.max(Math.round(value), 1), 100)
    editor.addMark('fontSize', `${next}px`)
    inputValue.value = String(next)
    editor.tf.focus?.()
}

const change = (delta: number) => {
    apply(displaySize.value + delta)
}

const onFocus = (event: FocusEvent) => {
    isFocused.value = true
    inputValue.value = String(displaySize.value)
    ;(event.target as HTMLInputElement).select()
}

const commit = () => {
    isFocused.value = false
    const next = Number.parseInt(inputValue.value, 10)

    if (!Number.isFinite(next) || next < 1 || next > 100) {
        inputValue.value = String(displaySize.value)
        editor.tf.focus?.()
        return
    }

    apply(next)
}

const cancel = () => {
    isFocused.value = false
    inputValue.value = String(displaySize.value)
    editor.tf.focus?.()
}
</script>
<style>
.font-size-control {
    display: inline-flex;
    align-items: center;
    gap: 2px;
}

.font-size-input {
    width: 34px;
    height: 26px;
    padding: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--foreground);
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    text-align: center;
    outline: none;
}

.font-size-input:hover,
.font-size-input:focus {
    background: var(--muted);
}
</style>
