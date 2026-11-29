<template>
    <ElDropdown trigger="click" @command="apply">
        <button class="toolbar-button toolbar-dropdown-button" type="button" title="Turn into">
            <Pilcrow />
            <span>{{ label }}</span>
            <ChevronDown class="dropdown-chevron" />
        </button>
        <template #dropdown>
            <ElDropdownMenu>
                <ElDropdownItem command="p">Paragraph</ElDropdownItem>
                <ElDropdownItem command="h1">Heading 1</ElDropdownItem>
                <ElDropdownItem command="h2">Heading 2</ElDropdownItem>
                <ElDropdownItem command="h3">Heading 3</ElDropdownItem>
                <ElDropdownItem command="blockquote" divided>Quote</ElDropdownItem>
            </ElDropdownMenu>
        </template>
    </ElDropdown>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { ChevronDown, Pilcrow } from 'lucide-vue-next'
import { Editor, Element } from 'slate'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()

const blockType = useEditorState((current) => {
    const { selection } = current
    if (!selection) return 'p'

    const entry = Editor.nodes(current as any, {
        at: selection,
        mode: 'lowest',
        match: (node: any) => Element.isElement(node) && Editor.isBlock(current as any, node),
    }).next().value as any

    return entry?.[0]?.type ?? 'p'
})

const label = computed(() => {
    switch (blockType.value) {
        case 'h1':
            return 'Heading 1'
        case 'h2':
            return 'Heading 2'
        case 'h3':
            return 'Heading 3'
        case 'blockquote':
            return 'Quote'
        default:
            return 'Paragraph'
    }
})

const apply = (type: string) => {
    editor.tf.setBlock(type)
}
</script>
<style>
.toolbar-dropdown-button {
    gap: 6px;
    min-width: 116px;
    justify-content: space-between;
    padding-inline: 8px;
}

.dropdown-chevron {
    width: 14px;
    height: 14px;
    color: var(--muted-foreground);
}
</style>
