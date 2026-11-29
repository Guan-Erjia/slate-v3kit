<template>
    <Button title="Undo" :disabled="disabled" @click="onClickUndo">
        <Undo2 />
    </Button>
</template>
<script setup lang="ts">
import { Undo2 } from 'lucide-vue-next'
import Button from '../Button.vue'
import { useEditorRef, useEditorState } from '../../plate'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.history?.undos?.length)

const onClickUndo = () => {
    if (!disabled.value) editor.tf.undo()
}
</script>
