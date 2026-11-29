<template>
    <Button :title="`${title} (not implemented)`" @click="notify">
        <slot></slot>
    </Button>
</template>
<script setup lang="ts">
import { ElMessage } from 'element-plus'
import Button from './Button.vue'

const props = defineProps<{ title: string }>()

const notify = () => {
    ElMessage.info(`${props.title} 尚未实现`)
}
</script>
