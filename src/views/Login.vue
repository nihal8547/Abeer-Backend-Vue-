<template>
  <div class="login-page">
    <!-- Left Side - Image Section -->
    <div class="left-section">
      <div class="image-container">
        <div class="clinic-image">
          <div class="image-placeholder">
            <div class="medical-icon">🏥</div>
            <h2>Welcome to Clinic Management</h2>
            <p>Professional healthcare management system</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Side - Login Form -->
    <div class="right-section">
      <div class="login-container">
        <div class="login-header">
          <div class="logo">
            <h1>🏥 Clinic Management</h1>
          </div>
          <p class="subtitle">Sign in to access the admin dashboard</p>
        </div>

        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label for="email">Email Address</label>
            <input
              id="email"
              v-model="formData.email"
              type="email"
              placeholder="Enter your email"
              required
              :disabled="loading"
            />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <div class="password-input">
              <input
                id="password"
                v-model="formData.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Enter your password"
                required
                :disabled="loading"
              />
              <button
                type="button"
                @click="togglePassword"
                class="password-toggle"
                :disabled="loading"
              >
                <Eye v-if="!showPassword" size="20" />
                <EyeOff v-else size="20" />
              </button>
            </div>
          </div>

          <div class="form-options">
            <label class="remember-me">
              <input type="checkbox" v-model="rememberMe" :disabled="loading" />
              <span>Remember me</span>
            </label>
            <a href="#" class="forgot-password" @click.prevent="handleForgotPassword">Forgot Password?</a>
          </div>

          <div v-if="rememberMe && formData.email" class="credentials-restored">
            <span class="restore-icon">✓</span>
            <span>Credentials restored from previous session</span>
          </div>

          <button type="submit" class="login-btn" :disabled="loading">
            <span v-if="loading" class="loading-spinner-small"></span>
            <span v-if="loading">Signing in...</span>
            <span v-else>Sign In</span>
          </button>

          <div v-if="error" class="error-message">
            <AlertCircle size="16" />
            {{ error }}
          </div>
        </form>

        <div class="login-footer">
          <p>Don't have an account? <a href="#" @click.prevent="handleSignUp">Contact Administrator</a></p>
        </div>
      </div>
    </div>

    <!-- Security Notice - Outside Login Card -->
    <div class="security-notice">
      <div class="security-content">
        <p>🔒 Secure system with encrypted credentials • ⚠️ Never share your password with anyone</p>
        <p>🛡️ Industry-standard encryption • 📱 Report unauthorized access to IT support</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '../firebase/config'
import { authService } from '../firebase/auth'
import { Eye, EyeOff, AlertCircle, Shield } from 'lucide-vue-next'

const router = useRouter()

const formData = reactive({
  email: '',
  password: ''
})

const loading = ref(false)
const error = ref('')
const showPassword = ref(false)
const rememberMe = ref(false)

// Load saved credentials on component mount
onMounted(() => {
  const savedCredentials = authService.getSavedCredentials()
  if (savedCredentials) {
    formData.email = savedCredentials.email
    rememberMe.value = savedCredentials.rememberMe
    console.log('Restored saved credentials:', { email: savedCredentials.email, rememberMe: savedCredentials.rememberMe })
  }
})

const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const handleLogin = async () => {
  try {
    loading.value = true
    error.value = ''

    // Use the enhanced auth service
    const result = await authService.signIn(formData.email, formData.password, rememberMe.value)
    
    if (result.success) {
      // Redirect to dashboard
      router.push('/')
    } else {
      // Handle specific error cases
      switch (result.error) {
        case 'auth/user-not-found':
          error.value = 'No account found with this email address.'
          break
        case 'auth/wrong-password':
          error.value = 'Incorrect password. Please try again.'
          break
        case 'auth/invalid-email':
          error.value = 'Please enter a valid email address.'
          break
        case 'auth/too-many-requests':
          error.value = 'Too many failed attempts. Please try again later.'
          break
        default:
          error.value = 'Login failed. Please check your credentials and try again.'
      }
    }
  } catch (err) {
    console.error('Login error:', err)
    error.value = 'An unexpected error occurred. Please try again.'
  } finally {
    loading.value = false
  }
}

const handleForgotPassword = async () => {
  if (!formData.email) {
    error.value = 'Please enter your email address first.'
    return
  }

  try {
    loading.value = true
    error.value = ''

    const result = await authService.resetPassword(formData.email)
    if (result.success) {
      error.value = 'Password reset email sent! Check your inbox.'
    } else {
      error.value = 'Failed to send password reset email. Please try again.'
    }
  } catch (err) {
    console.error('Password reset error:', err)
    error.value = 'Failed to send password reset email. Please try again.'
  } finally {
    loading.value = false
  }
}

const handleSignUp = () => {
  error.value = 'Please contact the system administrator to create an account.'
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.left-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  position: relative;
}

.image-container {
  width: 100%;
  max-width: 600px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clinic-image {
  width: 100%;
  height: 500px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.image-placeholder {
  text-align: center;
  color: white;
  z-index: 2;
}

.medical-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  animation: pulse 2s infinite;
}

.image-placeholder h2 {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.image-placeholder p {
  font-size: 1.2rem;
  margin: 0;
  opacity: 0.9;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.right-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.login-container {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  padding: 3rem;
  width: 100%;
  max-width: 450px;
  position: relative;
  z-index: 2;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.logo h1 {
  color: #667eea;
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.subtitle {
  color: #6b7280;
  font-size: 1rem;
  margin: 0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
}

.form-group input {
  padding: 0.875rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: #f9fafb;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group input:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.password-input {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: color 0.2s ease;
}

.password-toggle:hover {
  color: #374151;
}

.password-toggle:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0.5rem 0;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
  cursor: pointer;
}

.remember-me input {
  margin: 0;
}

.forgot-password {
  color: #667eea;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  transition: color 0.2s ease;
}

.forgot-password:hover {
  color: #5a67d8;
}

.credentials-restored {
  background: #f0f9ff;
  border: 1px solid #0ea5e9;
  color: #0c4a6e;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.restore-icon {
  background: #0ea5e9;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.login-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1rem;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.error-message {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 0.875rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
}

.security-notice {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%);
  color: white;
  padding: 1rem 2rem;
  text-align: center;
  z-index: 1000;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
}

.security-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.security-content p {
  color: white;
  font-size: 0.875rem;
  line-height: 1.4;
  margin: 0;
  font-weight: 500;
}

.login-footer {
  text-align: center;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e5e7eb;
}

.login-footer p {
  color: #6b7280;
  font-size: 0.875rem;
  margin: 0;
}

.login-footer a {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.login-footer a:hover {
  text-decoration: underline;
}

.login-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.background-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 75% 75%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
  animation: float 6s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.loading-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Responsive Design */
@media (max-width: 1024px) {
  .login-page {
    flex-direction: column;
  }
  
  .left-section {
    flex: none;
    height: 40vh;
    padding: 1rem;
  }
  
  .right-section {
    flex: none;
    height: 60vh;
    padding: 1rem;
  }
  
  .clinic-image {
    height: 300px;
  }
  
  .image-placeholder h2 {
    font-size: 2rem;
  }
  
  .image-placeholder p {
    font-size: 1rem;
  }
}

@media (max-width: 640px) {
  .login-container {
    margin: 0.5rem;
    padding: 1.5rem;
  }
  
  .logo h1 {
    font-size: 1.5rem;
  }

  .left-section {
    height: 30vh;
    padding: 0.5rem;
  }
  
  .right-section {
    height: 70vh;
    padding: 0.5rem;
  }
  
  .clinic-image {
    height: 200px;
  }
  
  .image-placeholder h2 {
    font-size: 1.5rem;
  }
  
  .image-placeholder p {
    font-size: 0.9rem;
  }
  
  .medical-icon {
    font-size: 3rem;
  }

  .security-notice {
    padding: 0.75rem 1rem;
  }

  .security-content p {
    font-size: 0.75rem;
  }
}
</style>
