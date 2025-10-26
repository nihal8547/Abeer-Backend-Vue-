<template>
  <div class="stats-page">
    <!-- Page Description -->
    <div class="page-description">
      <p>Manage your website statistics and counters. Update the numbers displayed on your public website to reflect your clinic's achievements and expertise.</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading statistics...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <h3>Error Loading Statistics</h3>
      <p>{{ error }}</p>
      <button @click="loadStats" class="btn-primary">Try Again</button>
    </div>

    <!-- Stats Form -->
    <div v-else class="stats-form-container">
      <div class="form-card">
        <div class="form-header">
          <h2>Update Statistics</h2>
          <p>Modify the numbers displayed on your website</p>
        </div>

        <form @submit.prevent="saveStats" class="stats-form">
          <div class="form-row">
            <!-- Happy Patients -->
            <div class="form-group">
              <label for="happyPatients">
                <i class="bi bi-emoji-smile"></i>
                Happy Patients
              </label>
              <input
                id="happyPatients"
                v-model="formData.happyPatients"
                type="number"
                min="0"
                placeholder="Enter number of happy patients"
                required
              />
              <small>Total number of satisfied patients</small>
            </div>

            <!-- Successful Treatments -->
            <div class="form-group">
              <label for="successfulTreatments">
                <i class="bi bi-check2-circle"></i>
                Successful Treatments
              </label>
              <input
                id="successfulTreatments"
                v-model="formData.successfulTreatments"
                type="number"
                min="0"
                placeholder="Enter number of successful treatments"
                required
              />
              <small>Total number of completed treatments</small>
            </div>
          </div>

          <div class="form-row">
            <!-- Years of Experience -->
            <div class="form-group">
              <label for="yearsExperience">
                <i class="bi bi-calendar3"></i>
                Years of Experience
              </label>
              <input
                id="yearsExperience"
                v-model="formData.yearsExperience"
                type="number"
                min="0"
                max="100"
                placeholder="Enter years of experience"
                required
              />
              <small>Number of years in business</small>
            </div>

            <!-- Expert Dentists -->
            <div class="form-group">
              <label for="expertDentists">
                <i class="bi bi-people"></i>
                Expert Dentists
              </label>
              <input
                id="expertDentists"
                v-model="formData.expertDentists"
                type="number"
                min="0"
                placeholder="Enter number of expert dentists"
                required
              />
              <small>Total number of dental experts</small>
            </div>
          </div>


          <!-- Preview Section -->
          <div class="preview-section">
            <h3>Preview</h3>
            <div class="stats-preview">
              <div class="preview-stats">
                <div class="preview-stat-item">
                  <i class="bi bi-emoji-smile"></i>
                  <span class="preview-number">{{ formData.happyPatients || 0 }}</span>
                  <p>Happy Patients</p>
                </div>
                <div class="preview-stat-item">
                  <i class="bi bi-check2-circle"></i>
                  <span class="preview-number">{{ formData.successfulTreatments || 0 }}</span>
                  <p>Successful Treatments</p>
                </div>
                <div class="preview-stat-item">
                  <i class="bi bi-calendar3"></i>
                  <span class="preview-number">{{ formData.yearsExperience || 0 }}</span>
                  <p>Years Experience</p>
                </div>
                <div class="preview-stat-item">
                  <i class="bi bi-people"></i>
                  <span class="preview-number">{{ formData.expertDentists || 0 }}</span>
                  <p>Expert Dentists</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Form Actions -->
          <div class="form-actions">
            <button type="button" @click="resetForm" class="btn-secondary" :disabled="submitting">
              Reset
            </button>
            <button type="submit" class="btn-primary" :disabled="submitting">
              <span v-if="submitting" class="loading-spinner-small"></span>
              {{ submitting ? 'Saving...' : 'Save Statistics' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Success Message -->
    <div v-if="successMessage" class="success-message">
      <i class="bi bi-check-circle"></i>
      {{ successMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { statsService } from '../firebase/services'

// Reactive data
const loading = ref(false)
const error = ref(null)
const submitting = ref(false)
const successMessage = ref('')

// Form data
const formData = reactive({
  happyPatients: 51260,
  successfulTreatments: 51259,
  yearsExperience: 14,
  expertDentists: 12
})

// Load stats from Firebase
const loadStats = async () => {
  try {
    loading.value = true
    error.value = null
    
    const stats = await statsService.getMainStats()
    if (stats) {
      // Update form data with existing stats
      Object.assign(formData, {
        happyPatients: stats.happyPatients || 51260,
        successfulTreatments: stats.successfulTreatments || 51259,
        yearsExperience: stats.yearsExperience || 14,
        expertDentists: stats.expertDentists || 12
      })
    }
  } catch (err) {
    error.value = err.message || 'Failed to load statistics'
    console.error('Error loading stats:', err)
  } finally {
    loading.value = false
  }
}

// Save stats to Firebase
const saveStats = async () => {
  try {
    submitting.value = true
    error.value = null
    
    const statsData = {
      happyPatients: parseInt(formData.happyPatients),
      successfulTreatments: parseInt(formData.successfulTreatments),
      yearsExperience: parseInt(formData.yearsExperience),
      expertDentists: parseInt(formData.expertDentists),
      lastUpdated: new Date().toISOString()
    }
    
    await statsService.updateMainStats(statsData)
    
    successMessage.value = 'Statistics updated successfully!'
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)
    
  } catch (err) {
    error.value = err.message || 'Failed to save statistics'
    console.error('Error saving stats:', err)
  } finally {
    submitting.value = false
  }
}

// Reset form to default values
const resetForm = () => {
  Object.assign(formData, {
    happyPatients: 51260,
    successfulTreatments: 51259,
    yearsExperience: 14,
    expertDentists: 12
  })
}

// Load stats on component mount
onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.stats-page {
  width: 100%;
  min-height: 100vh;
  background: #f8fafc;
}

.page-description {
  background: white;
  padding: 1.5rem 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  border-left: 4px solid #667eea;
}

.page-description p {
  margin: 0;
  color: #6b7280;
  font-size: 1rem;
  line-height: 1.6;
}

.stats-form-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 1rem;
}

.form-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.form-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  text-align: center;
}

.form-header h2 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.form-header p {
  margin: 0;
  opacity: 0.9;
}

.stats-form {
  padding: 2rem;
}

.form-section {
  margin: 2rem 0;
  padding: 1.5rem 0;
  border-top: 1px solid #e5e7eb;
}

.form-section h3 {
  margin: 0 0 1rem 0;
  color: #374151;
  font-size: 1.1rem;
  font-weight: 600;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
}

.form-group label i {
  color: #667eea;
  font-size: 1rem;
}

.form-group input {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group small {
  margin-top: 0.25rem;
  color: #6b7280;
  font-size: 0.8rem;
}

.preview-section {
  margin: 2rem 0;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.preview-section h3 {
  margin: 0 0 1rem 0;
  color: #374151;
  font-size: 1.1rem;
  font-weight: 600;
}

.preview-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.preview-stat-item {
  text-align: center;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.preview-stat-item i {
  font-size: 2rem;
  color: #667eea;
  margin-bottom: 0.5rem;
  display: block;
}

.preview-number {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.preview-stat-item p {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e5e7eb;
}

.btn-primary, .btn-secondary {
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover:not(:disabled) {
  background: #e5e7eb;
}

.btn-primary:disabled, .btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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

.loading-state, .error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f4f6;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.error-state h3 {
  margin: 0 0 0.5rem 0;
  color: #1f2937;
}

.error-state p {
  margin: 0 0 1.5rem 0;
  color: #6b7280;
}

.success-message {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #10b981;
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .preview-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .page-header h1 {
    font-size: 2rem;
  }
}
</style>
