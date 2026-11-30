<template>
    <Button :title="title" :disabled="disabled" @click="run">
        <slot></slot>
    </Button>
</template>
<script setup lang="ts">
import { useEditorRef, useEditorState } from '../plate'
import Button from './Button.vue'

const props = defineProps<{
    title: string
    /** Path of a core-layer transform, e.g. `toggleNode.insert`. */
    command: string
}>()

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.selection)

const run = () => {
    const fn = props.command
        .split('.')
        .reduce<any>((target, key) => target?.[key], editor.tf)

    if (typeof fn === 'function') fn()
    editor.tf.focus?.()
}
</script>
