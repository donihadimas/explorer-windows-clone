<template>
  <input
    ref="el"
    v-model="value"
    @keydown.enter="commit"
    @keydown.esc="cancel"
    @blur="commit"
    class="px-2 py-1 rounded border w-full"
  />
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
const props = defineProps<{ modelValue: string }>()
const emit = defineEmits(['update:modelValue', 'commit', 'cancel'])
const value = ref(props.modelValue || '')
const el = ref<HTMLInputElement | null>(null)
onMounted(() => el.value?.focus())
function commit() {
  emit('update:modelValue', value.value)
  emit('commit', value.value)
}
function cancel() {
  emit('cancel')
}
</script>
