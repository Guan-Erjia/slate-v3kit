<template>
    <Button :title="modelValue ? 'Edit mode' : 'Read only'" :active="modelValue"
        @click="emit('update:modelValue', !modelValue)">
        <Moon />
    </Button>
</template>
<script setup lang="ts">
import { Moon } from 'lucide-vue-next'
import Button from './Button.vue'

defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
</script>
