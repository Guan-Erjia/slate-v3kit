<template>
    <ElPopover v-model:visible="open" trigger="click" :width="208" placement="bottom">
        <template #reference>
            <span class="color-trigger">
                <Button :title="title" :active="active">
                    <span class="color-glyph">
                        <component :is="icon" class="color-icon" />
                        <span class="color-bar" :style="barStyle"></span>
                    </span>
                </Button>
            </span>
        </template>

        <div class="color-grid">
            <button v-for="color in palette" :key="color" class="color-swatch" :style="{ background: color }"
                :title="color" @click="apply(color)"></button>
            <button class="color-swatch color-reset" title="Reset" @click="apply(null)">×</button>
        </div>
    </ElPopover>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElPopover } from 'element-plus'
import { Baseline, PaintBucket } from 'lucide-vue-next'
import { useEditorRef, useEditorState } from '../plate'
import Button from './Button.vue'

const props = defineProps<{
    mark: 'color' | 'backgroundColor'
    title?: string
}>()

const editor = useEditorRef()
const open = ref(false)

const current = useEditorState((currentEditor) => currentEditor.api.getMark?.(props.mark) as string | undefined)
const active = computed(() => !!current.value)

const icon = computed(() => (props.mark === 'color' ? Baseline : PaintBucket))
const barStyle = computed(() => ({ backgroundColor: current.value || 'transparent' }))

const palette =
    props.mark === 'color'
        ? [
            '#111827', '#6b7280', '#ef4444', '#f97316', '#eab308',
            '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899',
        ]
        : [
            '#fef2f2', '#fff7ed', '#fefce8', '#f0fdf4', '#ecfdf5',
            '#eff6ff', '#eef2ff', '#faf5ff', '#fdf2f8', '#f3f4f6',
        ]

const apply = (value: string | null) => {
    if (value) {
        editor.addMark(props.mark, value)
    } else {
        editor.removeMark(props.mark)
    }
    open.value = false
}
</script>
<style>
.color-glyph {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.color-trigger {
    display: inline-flex;
}

.color-icon {
    width: 16px;
    height: 16px;
}

.color-bar {
    position: absolute;
    right: 1px;
    bottom: -2px;
    left: 1px;
    height: 3px;
    border-radius: 1px;
}

.color-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 6px;
    padding: 2px;
}

.color-swatch {
    width: 24px;
    height: 24px;
    border: 1px solid var(--border);
    border-radius: 5px;
    cursor: pointer;
}

.color-swatch:hover {
    outline: 2px solid var(--ring);
    outline-offset: 1px;
}

.color-reset {
    background: var(--muted);
    color: var(--muted-foreground);
    font-size: 16px;
    line-height: 1;
}
</style>
