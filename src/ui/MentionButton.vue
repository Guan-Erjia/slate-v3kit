<template>
    <ElDropdown trigger="click" :disabled="disabled" @command="insert">
        <button class="toolbar-button" type="button" title="Mention">@</button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem v-for="user in users" :key="user" :command="user">
                    {{ user }}
                </ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
</template>
<script setup lang="ts">
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()
const users: string[] = editor.getOption('mention', 'users') ?? []

const disabled = useEditorState((current) => !current.selection)

const insert = (value: string) => {
    editor.tf.mention?.insert(value)
}
</script>
