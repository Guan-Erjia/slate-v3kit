<template>
    <div class="comment-count" title="Comments">
        <MessageSquare />
        <span>{{ count }}</span>
    </div>
</template>
<script setup lang="ts">
import { MessageSquare } from 'lucide-vue-next'
import { discussionsData } from '../components/comment/uitls'

const count = discussionsData.reduce((total, discussion) => total + discussion.comments.length, 0)
</script>
<style>
.comment-count {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 32px;
    padding: 0 8px;
    border-radius: 6px;
    color: var(--muted-foreground);
    font-size: 12px;
    user-select: none;
}

.comment-count svg {
    width: 16px;
    height: 16px;
}
</style>
