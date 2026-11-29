<template>
    <ElDropdown :disabled="disabled" trigger="click" @command="apply">
        <button class="toolbar-button" type="button" :title="title">
            <FoldVertical />
        </button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem v-for="value in values" :key="String(value)" :command="value">
                    {{ value }}
                </ElDropdownItem>
                <ElDropdownItem :command="'default'">Default</ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
</template>
<script setup lang="ts">
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { FoldVertical } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

defineProps<{ title?: string }>()

const editor = useEditorRef()
const values = [1, 1.15, 1.5, 2, 2.5]

const disabled = useEditorState((current) => !current.selection)

const apply = (value: number | string) => {
    editor.tf.lineHeight?.set(value === 'default' ? 1.5 : Number(value))
}
</script>
