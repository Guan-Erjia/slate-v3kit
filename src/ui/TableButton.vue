<template>
    <ElDropdown :disabled="disabled" trigger="click" @command="run">
        <button class="toolbar-button" type="button" title="Table">
            <Table />
        </button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem command="insertTable">Insert 3×3 table</ElDropdownItem>
                <ElDropdownItem command="insertRowAbove" divided>Insert row above</ElDropdownItem>
                <ElDropdownItem command="insertRowBelow">Insert row below</ElDropdownItem>
                <ElDropdownItem command="insertColumnLeft">Insert column left</ElDropdownItem>
                <ElDropdownItem command="insertColumnRight">Insert column right</ElDropdownItem>
                <ElDropdownItem command="toggleHeaderRow" divided>Toggle header row</ElDropdownItem>
                <ElDropdownItem command="mergeRight">Merge right</ElDropdownItem>
                <ElDropdownItem command="mergeDown">Merge down</ElDropdownItem>
                <ElDropdownItem command="unmerge">Unmerge</ElDropdownItem>
                <ElDropdownItem command="deleteRow" divided>Delete row</ElDropdownItem>
                <ElDropdownItem command="deleteColumn">Delete column</ElDropdownItem>
                <ElDropdownItem command="deleteTable">Delete table</ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
</template>
<script setup lang="ts">
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { Table } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.selection)

const run = (command: string) => {
    const table = (editor.tf as any).table
    table?.[command]?.()
}
</script>
