<template>
    <ElTooltip :content="props.title" :visible="props.disabled ? false : undefined" effect="dark" :show-after="150"
        :hide-after="0" :show-arrow="false">
        <button v-bind="attrs" class="toolbar-button" :title="props.title"
            :class="{ 'toolbar-button-disabled': props.disabled, 'toolbar-button-active': props.active }">
            <slot></slot>
        </button>
    </ElTooltip>
</template>
<script lang="ts" setup>
import { useAttrs } from 'vue';

const props = defineProps<{
    title?: string
    disabled?: boolean
    active?: boolean
}>()
const attrs = useAttrs()
</script>
<style>
.toolbar-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 32px;
    height: 32px;
    padding: 0 6px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--foreground);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
    cursor: pointer;
    outline: none;
    transition: background-color 0.15s, color 0.15s;
}

.toolbar-button>svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    pointer-events: none;
}

.toolbar-button:hover {
    background-color: var(--muted);
    color: var(--muted-foreground);
}

.toolbar-button-active {
    background-color: var(--accent);
    color: var(--accent-foreground);
}

.toolbar-button-disabled {
    opacity: 0.5;
    pointer-events: none;
}

.toolbar-button-disabled:hover {
    background-color: transparent;
}
</style>
