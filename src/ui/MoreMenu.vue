<template>
    <ElDropdown trigger="click" @command="run">
        <button class="toolbar-button" type="button" title="More">
            <MoreHorizontal />
        </button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem command="kbd">
                    <Keyboard class="menu-icon" /> Keyboard input
                </ElDropdownItem>
                <ElDropdownItem command="superscript">
                    <Superscript class="menu-icon" /> Superscript
                </ElDropdownItem>
                <ElDropdownItem command="subscript">
                    <Subscript class="menu-icon" /> Subscript
                </ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
</template>
<script setup lang="ts">
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { Keyboard, MoreHorizontal, Subscript, Superscript } from 'lucide-vue-next'
import { useEditorRef } from '../plate'

const editor = useEditorRef()

const run = (type: string) => {
    editor.tf.toggleMark(type)
}
</script>
<style>
.menu-icon {
    width: 15px;
    height: 15px;
    margin-right: 8px;
}
</style>
