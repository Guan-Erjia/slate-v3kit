<template>
    <div class="font-size-control">
        <button class="toolbar-button" type="button" title="Decrease font size" :disabled="disabled" @click="change(-2)">
            <Minus />
        </button>
        <span class="font-size-value">{{ size }}</span>
        <button class="toolbar-button" type="button" title="Increase font size" :disabled="disabled" @click="change(2)">
            <Plus />
        </button>
    </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { Minus, Plus } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.selection)
const currentSize = useEditorState((current) => current.api.getMark?.('fontSize') as string | undefined)

const size = computed(() => Number.parseInt(currentSize.value ?? '16', 10) || 16)

const change = (delta: number) => {
    const next = Math.min(Math.max(size.value + delta, 8), 96)
    editor.addMark('fontSize', `${next}px`)
}
</script>
<style>
.font-size-control {
    display: inline-flex;
    align-items: center;
}

.font-size-value {
    min-width: 28px;
    color: var(--foreground);
    font-size: 13px;
    font-weight: 500;
    text-align: center;
    user-select: none;
}
</style>
