<template>
    <Button title="Undo" :disabled="disabled" @click="onClickUndo">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            class="lucide lucide-undo2 lucide-undo-2" aria-hidden="true">
            <path d="M9 14 4 9l5-5"></path>
            <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"></path>
        </svg>
    </Button>
</template>
<script setup lang="ts">
import Button from '../Button.vue'
import { useEditorRef, useEditorState } from '../../plate'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.history?.undos?.length)

const onClickUndo = () => {
    if (!disabled.value) editor.tf.undo()
}
</script>
