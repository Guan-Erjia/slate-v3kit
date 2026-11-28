<template>
    <Button :title="title" :active="active" :disabled="disabled" @click="onClick">
        <slot></slot>
    </Button>
</template>
<script setup lang="ts">
import { useEditorRef, useEditorState } from '../plate'
import Button from './Button.vue'

const props = defineProps<{
    type: string
    title?: string
}>()

const editor = useEditorRef()
const active = useEditorState((current) => current.api.isBlockActive(props.type))
const disabled = useEditorState((current) => !current.selection)

const onClick = () => {
    editor.tf.toggleBlock(props.type)
}
</script>
<style scoped>
:deep(.toolbar-button) {
    min-width: 32px;
    padding-inline: 5px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.01em;
}
</style>

