<template>
    <div class="toolbar-group">
        <slot></slot>
        <div class="toolbar-br"></div>
    </div>
</template>
<script lang="ts" setup>
</script>
<style scoped>
.toolbar-group {
    display: flex;
    align-items: center;
}

.toolbar-br {
    display: inline-block;
    flex-shrink: 0;
    width: 1px;
    height: 24px;
    margin: 0 8px;
    background-color: var(--border);
}

.toolbar-group:last-child .toolbar-br {
    display: none;
}
</style>
