<template>
    <Button :title="title ?? 'Link'" :active="active" :disabled="disabled" @click="onClick">
        <LinkIcon />
    </Button>
</template>
<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import { Link as LinkIcon } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'
import Button from './Button.vue'

defineProps<{
    title?: string
}>()

const editor = useEditorRef()
const active = useEditorState((current) => current.api.link?.isActive() ?? false)
const disabled = useEditorState((current) => !current.selection)

const onClick = async () => {
    const currentUrl = editor.api.link?.getUrl() ?? ''

    try {
        const { value } = await ElMessageBox.prompt('Enter URL', 'Link', {
            confirmButtonText: 'Apply',
            cancelButtonText: 'Cancel',
            inputPlaceholder: 'https://example.com',
            inputValue: currentUrl,
        })

        if (value === '') {
            editor.tf.link?.remove()
        } else {
            editor.tf.link?.insert(value)
        }
    } catch {
        // cancelled
    }
}
</script>
