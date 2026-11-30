<template>
    <span ref="rootRef" :class="['suggestion', isRemove ? 'suggestion-remove' : 'suggestion-insert', attributes?.class]"
        :style="attributes?.style">
        <slot></slot>
        <Teleport v-if="active && suggestions.length" to="body">
            <div class="suggestion-card" :style="popoverStyle" v-bind="popoverEvents">
                <div v-for="item in suggestions" :key="item.id" class="suggestion-row">
                    <div class="suggestion-info">
                        <span class="suggestion-badge" :class="`is-${item.type}`">
                            {{ item.type === 'remove' ? 'Remove' : 'Insert' }}
                        </span>
                        <span class="suggestion-user">{{ item.userId }}</span>
                        <span class="suggestion-time">{{ formatTimeAgo(item.createdAt) }}</span>
                    </div>
                    <div class="suggestion-actions">
                        <button class="suggestion-button" type="button" title="Accept" @click="accept(item.id)">
                            <Check />
                        </button>
                        <button class="suggestion-button" type="button" title="Reject" @click="reject(item.id)">
                            <X />
                        </button>
                    </div>
                </div>
            </div>
        </Teleport>
    </span>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { Check, X } from 'lucide-vue-next'
import type { PlateEditor } from '../../plate/core/types'
import { formatTimeAgo, useLeafPopover } from '../leaf-popover'

interface SuggestionInfo {
    id: string
    type: 'insert' | 'remove'
    userId: string
    createdAt: number
}

const props = defineProps<{
    editor: PlateEditor
    leaf: Record<string, any>
    text?: Record<string, any>
    plugin?: unknown
    leafPosition?: unknown
    attributes?: Record<string, any>
}>()

const { rootRef, active, popoverStyle, popoverEvents } = useLeafPopover(() => props.text)

const suggestions = computed<SuggestionInfo[]>(() =>
    Object.entries(props.leaf)
        .filter(([key, value]) => key.startsWith('suggestion_') && value && typeof value === 'object')
        .map(([, value]) => value as SuggestionInfo),
)

const isRemove = computed(() => suggestions.value.some((item) => item.type === 'remove'))

const accept = (id: string) => props.editor.tf.suggestion.accept(id)
const reject = (id: string) => props.editor.tf.suggestion.reject(id)
</script>
<style scoped>
.suggestion-insert {
    background-color: #d1fae5;
    color: #047857;
}

.suggestion-remove {
    background-color: #fee2e2;
    color: #b91c1c;
    text-decoration: line-through;
}

.suggestion-card {
    z-index: 100;
    box-sizing: border-box;
    width: 280px;
    padding: 6px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--background);
    box-shadow: 0 8px 24px oklch(0 0 0 / 0.14);
}

.suggestion-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 6px;
}

.suggestion-info {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    font-size: 13px;
}

.suggestion-badge {
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
}

.suggestion-badge.is-insert {
    background: #d1fae5;
    color: #047857;
}

.suggestion-badge.is-remove {
    background: #fee2e2;
    color: #b91c1c;
}

.suggestion-user {
    font-weight: 600;
}

.suggestion-time {
    color: var(--muted-foreground);
    font-size: 12px;
}

.suggestion-actions {
    display: flex;
    gap: 2px;
}

.suggestion-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    padding: 0;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--foreground);
    cursor: pointer;
}

.suggestion-button:hover {
    background: var(--accent);
}

.suggestion-button svg {
    width: 15px;
    height: 15px;
}
</style>
