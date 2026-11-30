<template>
    <ElDropdown trigger="click" :disabled="disabled || busy" @command="run">
        <button class="toolbar-button" type="button" :title="title" :disabled="disabled || busy">
            <Loader2 v-if="busy" class="media-spin" />
            <slot v-else></slot>
        </button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem command="upload">Upload from device</ElDropdownItem>
                <ElDropdownItem command="url">Insert from URL</ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
    <input ref="inputRef" type="file" hidden :accept="MEDIA_ACCEPT[kind]" @change="onFileChange" />
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { ElDropdown, ElDropdownItem, ElDropdownMenu, ElMessage, ElMessageBox } from 'element-plus'
import { Loader2 } from 'lucide-vue-next'
import { MEDIA_ACCEPT, useEditorRef, useEditorState, type MediaKind } from '../plate'

const props = defineProps<{
    kind: MediaKind
    title: string
}>()

const editor = useEditorRef()
const inputRef = ref<HTMLInputElement>()
const busy = ref(false)
const disabled = useEditorState((current) => !current.selection)

const run = async (command: string) => {
    if (command === 'upload') {
        inputRef.value?.click()
        return
    }

    try {
        const { value } = await ElMessageBox.prompt('Enter URL', props.title, {
            confirmButtonText: 'Insert',
            cancelButtonText: 'Cancel',
            inputPlaceholder: 'https://example.com/file',
            inputPattern: /^\S+$/,
            inputErrorMessage: 'URL is required',
        })
        editor.tf.media.insertFromUrl(props.kind, value.trim())
        editor.tf.focus?.()
    } catch {
        // cancelled
    }
}

const onFileChange = async (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return

    busy.value = true
    try {
        await editor.tf.media.insertFromFile(props.kind, file)
        editor.tf.focus?.()
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : 'Upload failed')
    } finally {
        busy.value = false
    }
}
</script>
<style>
.media-spin {
    animation: media-spin 0.9s linear infinite;
}

@keyframes media-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
