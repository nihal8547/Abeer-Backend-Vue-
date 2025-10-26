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
  async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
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
      // Clear local storage
      localStorage.removeItem('clinic_user')
      sessionStorage.removeItem('clinic_user')
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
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
  if (currentUser) {
    next()
  } else {
    next('/login')
  }
}

export const requireGuest = (to, from, next) => {
  const currentUser = auth.currentUser
  if (currentUser) {
    next('/')
  } else {
    next()
  }
}
