<template>
    <Button :title="title" :active="active" :disabled="disabled" @click="onClick">
        <component :is="icon" />
    </Button>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { CheckSquare, IndentDecrease, IndentIncrease, List, ListOrdered } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'
import Button from './Button.vue'

const props = defineProps<{
    action: 'toggleBulleted' | 'toggleNumbered' | 'toggleTodo' | 'indent' | 'outdent'
    title?: string
}>()

const editor = useEditorRef()

const listStyleType =
    props.action === 'toggleBulleted'
        ? 'disc'
        : props.action === 'toggleNumbered'
            ? 'decimal'
            : props.action === 'toggleTodo'
                ? 'todo'
                : ''

const icon = computed(() => {
    switch (props.action) {
        case 'toggleBulleted':
            return List
        case 'toggleNumbered':
            return ListOrdered
        case 'toggleTodo':
            return CheckSquare
        case 'indent':
            return IndentIncrease
        default:
            return IndentDecrease
    }
})

const active = useEditorState((current) => {
    if (listStyleType) return current.api.list?.isActive(listStyleType) ?? false
    if (props.action === 'outdent') return current.api.list?.isIndented() ?? false
    return false
})

const disabled = useEditorState((current) => !current.selection)

const onClick = () => {
    const transforms = (editor.tf as any).list
    transforms?.[props.action]?.()
}
</script>
