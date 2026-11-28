<template>
    <Button title="Redo" :disabled="disabled" @click="onClickRedo">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            class="lucide lucide-redo2 lucide-redo-2" aria-hidden="true">
            <path d="m15 14 5-5-5-5"></path>
            <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"></path>
        </svg>
    </Button>
</template>
<script setup lang="ts">
import Button from '../Button.vue'
import { useEditorRef, useEditorState } from '../../plate'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.history?.redos?.length)

const onClickRedo = () => {
    if (!disabled.value) editor.tf.redo()
}
</script>
