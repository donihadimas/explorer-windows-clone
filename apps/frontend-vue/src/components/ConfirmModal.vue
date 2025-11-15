<script lang="ts" setup>
withDefaults(defineProps<{ show: boolean; title?: string; message?: string }>(), {
  title: 'Confirm Action',
  message: 'Are you sure you want to continue?'
});
defineEmits<{ cancel: []; confirm: [] }>();
</script>

<template>
<div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center">
<div class="absolute inset-0 bg-black/40" @click="$emit('cancel')"></div>
<div class="bg-white p-6 rounded-lg shadow-lg z-10 w-96 max-w-[90vw]">
<h3 class="font-semibold text-lg mb-3">{{ title }}</h3>
<p class="text-gray-600 mb-6">{{ message }}</p>
<div class="flex justify-end gap-3">
<button class="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors" @click="$emit('cancel')">Cancel</button>
<button class="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors" @click="$emit('confirm')">Delete</button>
</div>
</div>
</div>
</template>