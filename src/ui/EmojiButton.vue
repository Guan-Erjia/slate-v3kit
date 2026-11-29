<template>
    <ElPopover v-model:visible="open" trigger="click" :width="248" placement="bottom">
        <template #reference>
            <button class="toolbar-button" type="button" title="Emoji" :disabled="disabled">
                <Smile />
            </button>
        </template>

        <div class="emoji-grid">
            <button v-for="emoji in emojis" :key="emoji" class="emoji-item" type="button" @click="insert(emoji)">
                {{ emoji }}
            </button>
        </div>
    </ElPopover>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { ElPopover } from 'element-plus'
import { Smile } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'

const editor = useEditorRef()
const open = ref(false)
const disabled = useEditorState((current) => !current.selection)

const emojis = [
    '😀', '😄', '😁', '😆', '😅', '😂', '🙂', '😉',
    '😊', '😍', '🤔', '😎', '😭', '😡', '👍', '👎',
    '👏', '🙏', '💪', '🎉', '🔥', '✨', '💡', '✅',
    '❌', '⭐', '❤️', '💙', '💜', '🚀',
]

const insert = (emoji: string) => {
    editor.insertText(emoji)
    open.value = false
}
</script>
<style>
.emoji-grid {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 2px;
}

.emoji-item {
    width: 26px;
    height: 26px;
    border: none;
    border-radius: 4px;
    background: transparent;
    font-size: 17px;
    line-height: 1;
    cursor: pointer;
}

.emoji-item:hover {
    background: var(--muted);
}
</style>
