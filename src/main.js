import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { authService } from './firebase/auth'

// Initialize the app
const app = createApp(App)

// Add session restoration before mounting
const initializeApp = async () => {
  // Check for valid session on app start
  const hasValidSession = authService.hasValidSession()
  
  if (hasValidSession) {
    console.log('Valid session found, user will be automatically logged in')
  } else {
    console.log('No valid session found, user needs to login')
  }
  
  // Mount the app
  app.use(router).mount('#app')
}

// Initialize the app
initializeApp()
