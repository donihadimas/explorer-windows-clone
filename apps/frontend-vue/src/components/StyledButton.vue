<template>
  <button
    :class="[
      'px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2',
      buttonStyle,
      disabled ? 'opacity-50 cursor-not-allowed' : '',
    ]"
    :disabled="disabled"
  >
    <font-awesome-icon v-if="icon" :icon="icon" class="mr-2" />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// Define TypeScript types
type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'ghost'
  | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl'

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    disabled?: boolean
    icon?: string
  }>(),
  {
    variant: 'primary',
    size: 'md',
    disabled: false,
    icon: '',
  },
)

const buttonStyles = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500 cursor-pointer',
  secondary: 'bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500 cursor-pointer',
  success: 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500 cursor-pointer',
  warning: 'bg-yellow-500 hover:bg-yellow-600 text-white focus:ring-yellow-400 cursor-pointer',
  danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500 cursor-pointer',
  ghost:
    'bg-transparent hover:bg-gray-100 text-gray-700 dark:hover:bg-gray-700 dark:text-gray-200 focus:ring-gray-500 cursor-pointer',
  outline:
    'bg-transparent border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white focus:ring-blue-500 cursor-pointer',
}

const sizeClasses = {
  sm: 'text-sm px-4 py-2',
  md: 'text-base px-6 py-3',
  lg: 'text-lg px-8 py-4',
  xl: 'text-xl px-10 py-5',
}

const buttonStyle = computed(() => {
  return [buttonStyles[props.variant], sizeClasses[props.size]].filter(Boolean).join(' ')
})
</script>

<style scoped>
/* Komponen ini menggunakan kelas Tailwind CSS untuk styling */
</style>
