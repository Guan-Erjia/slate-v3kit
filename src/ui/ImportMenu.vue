<template>
    <Button title="Import (.md / .json)" @click="pick">
        <Upload />
    </Button>
    <input ref="inputRef" type="file" hidden accept=".md,.markdown,.json,text/markdown,application/json"
        @change="onChange" />
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Upload } from 'lucide-vue-next'
import { useEditorRef } from '../plate'
import Button from './Button.vue'

const editor = useEditorRef()
const inputRef = ref<HTMLInputElement>()

const pick = () => inputRef.value?.click()

const onChange = async (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return

    try {
        await ElMessageBox.confirm('Importing replaces the current document. Continue?', 'Import', {
            confirmButtonText: 'Replace',
            cancelButtonText: 'Cancel',
            type: 'warning',
        })
    } catch {
        return
    }

    try {
        const text = await file.text()
        if (/\.json$/i.test(file.name)) {
            editor.tf.serialize.fromJson(text)
        } else {
            editor.tf.serialize.fromMarkdown(text)
        }
        ElMessage.success(`Imported ${file.name}`)
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : 'Import failed')
    }
}
</script>
