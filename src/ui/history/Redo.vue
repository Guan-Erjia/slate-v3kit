<template>
    <Button title="Redo" :disabled="disabled" @click="onClickRedo">
        <Redo2 />
    </Button>
</template>
<script setup lang="ts">
import { Redo2 } from 'lucide-vue-next'
import Button from '../Button.vue'
import { useEditorRef, useEditorState } from '../../plate'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.history?.redos?.length)

const onClickRedo = () => {
    if (!disabled.value) editor.tf.redo()
}
</script>
