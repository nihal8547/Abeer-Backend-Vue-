<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from './firebase/auth'
import { authService } from './firebase/auth'
import Layout from './components/Layout.vue'

const route = useRoute()
const { user, loading } = useAuth()

const showLayout = computed(() => {
  return route.name !== 'Login' && (user.value || authService.hasValidSession())
})

const showLogin = computed(() => {
  return route.name === 'Login' || (!user.value && !loading.value && !authService.hasValidSession())
})
</script>

<template>
  <div v-if="loading" class="loading-screen">
    <div class="loading-spinner"></div>
    <p>Loading...</p>
  </div>
  <Layout v-else-if="showLayout" />
  <router-view v-else-if="showLogin" />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  height: 100%;
  width: 100%;
  overflow: hidden;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

body {
  height: 100%;
  width: 100%;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f8fafc;
  overflow: hidden;
  margin: 0;
  padding: 0;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

#app {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.loading-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
