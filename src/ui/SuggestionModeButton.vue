<template>
    <Button :title="active ? 'Suggesting: edits become suggestions' : 'Editing: edits apply directly'"
        :active="active" @click="toggle">
        <PencilLine />
    </Button>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { PencilLine } from 'lucide-vue-next'
import { useEditorRef } from '../plate'
import Button from './Button.vue'

const editor = useEditorRef()
const active = computed(() => !!(editor as any).suggestionState?.isSuggesting)

const toggle = () => {
    editor.tf.suggestion.setSuggesting(!active.value)
    editor.tf.focus?.()
}
</script>
