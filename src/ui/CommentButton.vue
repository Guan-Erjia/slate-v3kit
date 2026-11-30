<template>
    <Button title="Add comment (select text first)" :disabled="disabled" @click="onClick">
        <MessageSquarePlus />
    </Button>
</template>
<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import { MessageSquarePlus } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'
import Button from './Button.vue'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.api.comment?.canAdd())

const onClick = async () => {
    try {
        const { value } = await ElMessageBox.prompt('Add a comment on the selected text', 'Comment', {
            confirmButtonText: 'Comment',
            cancelButtonText: 'Cancel',
            inputPattern: /\S+/,
            inputErrorMessage: 'Comment is required',
        })

        if (!editor.tf.comment.add(value)) ElMessage.warning('Select some text first')
    } catch {
        // cancelled
    }
}
</script>
