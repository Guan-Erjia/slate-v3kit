<template>
  <div class="toolbar-container">
    <slot></slot>
  </div>
</template>
<script lang="ts" setup>
</script>
<style>
.toolbar-container {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 2px;
  width: 100%;
  padding: 4px;
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid var(--border);
  background-color: oklch(1 0 0 / 0.95);
  box-sizing: border-box;
  backdrop-filter: blur(8px);
}

.toolbar-container::-webkit-scrollbar {
  display: none;
}

.toolbar-container > * {
  flex-shrink: 0;
}
</style>
