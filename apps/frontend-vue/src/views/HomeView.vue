<script setup lang="ts">
import TheWelcome from '../components/TheWelcome.vue'
import StyledButton from '../components/StyledButton.vue'
</script>

<template>
  <main>
    <TheWelcome />
    
    <div class="container mx-auto px-4 py-8">
      <h2 class="text-2xl font-bold mb-4">Font Awesome Icon Examples</h2>
      
      <div class="flex flex-wrap gap-4 mb-8">
        <StyledButton variant="primary" icon="user-secret">
          With Icon
        </StyledButton>
        
        <StyledButton variant="secondary" icon="user-secret">
          Secondary
        </StyledButton>
        
        <StyledButton variant="success" icon="user-secret">
          Success
        </StyledButton>
        
        <StyledButton variant="warning" icon="user-secret">
          Warning
        </StyledButton>
        
        <StyledButton variant="danger" icon="user-secret">
          Danger
        </StyledButton>
      </div>
      
      <div class="text-gray-600">
        <p>Note: We're using the 'user-secret' icon as an example. You can add more icons to your main.ts file.</p>
      </div>
    </div>
  </main>
</template>
