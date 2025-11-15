<script setup lang="ts">
import StyledButton from '@/components/StyledButton.vue'
import { ref } from 'vue'

const count = ref(0)

const increment = () => {
  console.log('increment')
  count.value++
}

const decrement = () => {
  console.log('decrement')
  count.value--
}
</script>

<template>
  <div class="flex flex-row items-center justify-center gap-5">
    <div>{{ count }}</div>
    <StyledButton variant="success" size="md" @click="increment">Tambah</StyledButton>
    <StyledButton variant="success" size="md" @click="decrement">Kurangi</StyledButton>
  </div>
</template>

<style>
@media (min-width: 1024px) {
  .about {
    min-height: 100vh;
    display: flex;
    align-items: center;
  }
}
</style>
