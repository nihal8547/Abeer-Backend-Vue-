import { ref, readonly } from 'vue'
import { 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth'
import { auth } from './config'

// Authentication service
export const authService = {
  // Sign in with email and password
  async signIn(email, password, rememberMe = false) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      
      // Store user session based on remember me preference
      const userData = {
        email: userCredential.user.email,
        uid: userCredential.user.uid,
        displayName: userCredential.user.displayName,
        rememberMe: rememberMe,
        lastLogin: new Date().toISOString()
      }
      
      if (rememberMe) {
        localStorage.setItem('clinic_user', JSON.stringify(userData))
        localStorage.setItem('clinic_remember_me', 'true')
      } else {
        sessionStorage.setItem('clinic_user', JSON.stringify(userData))
        localStorage.removeItem('clinic_remember_me')
      }
      
      return {
        success: true,
        user: userCredential.user
      }
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  },

  // Sign out
  async signOut() {
    try {
      await firebaseSignOut(auth)
      // Clear all storage
      localStorage.removeItem('clinic_user')
      localStorage.removeItem('clinic_remember_me')
      sessionStorage.removeItem('clinic_user')
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  },

  // Get saved credentials for remember me
  getSavedCredentials() {
    try {
      const rememberMe = localStorage.getItem('clinic_remember_me') === 'true'
      const userData = rememberMe 
        ? localStorage.getItem('clinic_user')
        : sessionStorage.getItem('clinic_user')
      
      if (userData) {
        const parsed = JSON.parse(userData)
        return {
          email: parsed.email || '',
          rememberMe: rememberMe,
          lastLogin: parsed.lastLogin
        }
      }
      return null
    } catch (error) {
      console.error('Error getting saved credentials:', error)
      return null
    }
  },

  // Check if user has a valid session
  hasValidSession() {
    const rememberMe = localStorage.getItem('clinic_remember_me') === 'true'
    const userData = rememberMe 
      ? localStorage.getItem('clinic_user')
      : sessionStorage.getItem('clinic_user')
    
    if (userData) {
      try {
        const parsed = JSON.parse(userData)
        // Check if session is not too old (30 days for remember me, 24 hours for session)
        const lastLogin = new Date(parsed.lastLogin)
        const now = new Date()
        const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000 // 30 days or 24 hours
        
        if (now.getTime() - lastLogin.getTime() < maxAge) {
          return true
        } else {
          // Clear expired session
          this.clearSession()
          return false
        }
      } catch (error) {
        console.error('Error validating session:', error)
        this.clearSession()
        return false
      }
    }
    return false
  },

  // Clear all session data
  clearSession() {
    localStorage.removeItem('clinic_user')
    localStorage.removeItem('clinic_remember_me')
    sessionStorage.removeItem('clinic_user')
  },

  // Get current user
  getCurrentUser() {
    return auth.currentUser
  },

  // Check if user is authenticated
  isAuthenticated() {
    return !!auth.currentUser
  },

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, callback)
  },

  // Send password reset email
  async resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  },

  // Create new user (admin only)
  async createUser(email, password, displayName) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      if (displayName) {
        await updateProfile(userCredential.user, { displayName })
      }
      return {
        success: true,
        user: userCredential.user
      }
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  }
}

// Auth state management
export const useAuth = () => {
  const user = ref(null)
  const loading = ref(true)

  onAuthStateChanged(auth, (firebaseUser) => {
    user.value = firebaseUser
    loading.value = false
  })

  return {
    user: readonly(user),
    loading: readonly(loading)
  }
}

// Route guards
export const requireAuth = (to, from, next) => {
  const currentUser = auth.currentUser
  const hasValidSession = authService.hasValidSession()
  
  if (currentUser || hasValidSession) {
    next()
  } else {
    // Clear any invalid session data
    authService.clearSession()
    next('/login')
  }
}

export const requireGuest = (to, from, next) => {
  const currentUser = auth.currentUser
  const hasValidSession = authService.hasValidSession()
  
  if (currentUser || hasValidSession) {
    next('/')
  } else {
    next()
  }
}
