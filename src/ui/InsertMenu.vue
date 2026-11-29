<template>
    <ElDropdown trigger="click" @command="run">
        <button class="toolbar-button" type="button" title="Insert" :disabled="disabled">
            <span class="insert-trigger">
                <Plus />
                <ChevronDown class="dropdown-chevron" />
            </span>
        </button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem command="p">Paragraph</ElDropdownItem>
                <ElDropdownItem command="h1">Heading 1</ElDropdownItem>
                <ElDropdownItem command="h2">Heading 2</ElDropdownItem>
                <ElDropdownItem command="h3">Heading 3</ElDropdownItem>
                <ElDropdownItem command="blockquote" divided>Quote</ElDropdownItem>
                <ElDropdownItem command="table" divided>Table</ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
</template>
<script setup lang="ts">
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { ChevronDown, Plus } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.selection)

const run = (command: string) => {
    if (command === 'table') {
        ;(editor.tf as any).table?.insertTable?.()
        return
    }

    editor.tf.setBlock(command)
}
</script>
<style>
.insert-trigger {
    display: inline-flex;
    align-items: center;
    gap: 1px;
}

.insert-trigger .dropdown-chevron {
    width: 12px;
    height: 12px;
    color: var(--muted-foreground);
}
</style>
