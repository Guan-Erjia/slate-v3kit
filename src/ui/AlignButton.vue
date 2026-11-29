<template>
    <ElDropdown :disabled="disabled" trigger="click" @command="apply">
        <button class="toolbar-button" :class="{ 'toolbar-button-active': active !== 'start' && active !== 'left' }"
            type="button" :title="title">
            <AlignLeft />
        </button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem command="left">Left</ElDropdownItem>
                <ElDropdownItem command="center">Center</ElDropdownItem>
                <ElDropdownItem command="right">Right</ElDropdownItem>
                <ElDropdownItem command="justify">Justify</ElDropdownItem>
                <ElDropdownItem command="start">Default</ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
</template>
<script setup lang="ts">
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { AlignLeft } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

defineProps<{ title?: string }>()

const editor = useEditorRef()
const disabled = useEditorState((current) => !current.selection)
const active = useEditorState((current) => current.api.align?.get() ?? 'start')

const apply = (value: string) => {
    editor.tf.align?.set(value)
}
</script>
