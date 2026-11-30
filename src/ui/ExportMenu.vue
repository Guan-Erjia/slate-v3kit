<template>
    <ElDropdown trigger="click" @command="run">
        <button class="toolbar-button" type="button" title="Export">
            <Download />
        </button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem command="markdown">Export as Markdown</ElDropdownItem>
                <ElDropdownItem command="html">Export as HTML</ElDropdownItem>
                <ElDropdownItem command="json">Export as JSON</ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
</template>
<script setup lang="ts">
import { ElDropdown, ElDropdownItem, ElDropdownMenu, ElMessage } from 'element-plus'
import { Download } from 'lucide-vue-next'
import { downloadTextFile, useEditorRef, type ExportFormat } from '../plate'

const editor = useEditorRef()

const run = (format: ExportFormat) => {
    const api = editor.api.serialize

    switch (format) {
        case 'markdown':
            downloadTextFile('document.md', api.toMarkdown(), 'text/markdown')
            break
        case 'html':
            downloadTextFile('document.html', api.toHtml('Document'), 'text/html')
            break
        default:
            downloadTextFile('document.json', api.toJson(), 'application/json')
    }

    ElMessage.success(`Exported as ${format}`)
}
</script>
