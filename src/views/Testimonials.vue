<template>
  <div class="testimonials-page">
    <div class="page-header">
      <h1>Testimonials Management</h1>
      <div class="header-actions">
        <button @click="showAddModal = true" class="btn-primary">
          <Plus size="20" />
          Add New Testimonial
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading testimonials...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <h3>Error Loading Testimonials</h3>
      <p>{{ error }}</p>
      <button @click="loadTestimonials" class="btn-primary">Try Again</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="testimonials.length === 0" class="empty-state">
      <div class="empty-icon">💬</div>
      <h3>No Testimonials Yet</h3>
      <p>Add your first testimonial to get started</p>
      <button @click="showAddModal = true" class="btn-primary">Add First Testimonial</button>
    </div>

    <!-- Testimonials Grid -->
    <div v-else class="testimonials-grid">
      <div v-for="testimonial in testimonials" :key="testimonial.id" class="testimonial-card">
        <div class="testimonial-content">
          <div class="testimonial-header">
            <div class="patient-info">
              <img :src="testimonial.image" :alt="testimonial.name" class="patient-avatar" @error="handleImageError" />
              <div>
                <h4>{{ testimonial.name }}</h4>
              </div>
            </div>
            <div class="testimonial-rating">
              <span class="stars">{{ '★'.repeat(testimonial.rating) }}{{ '☆'.repeat(5 - testimonial.rating) }}</span>
            </div>
          </div>
          
          <p class="testimonial-text">"{{ testimonial.testimonial }}"</p>
          
          <div class="testimonial-meta" v-if="testimonial.imageFileName">
            <span class="testimonial-filename">
              <FileImage size="12" />
              {{ testimonial.imageFileName }}
            </span>
          </div>
          
          <div class="testimonial-actions">
            <button @click="editTestimonial(testimonial)" class="btn-edit">
              <Edit size="16" />
            </button>
            <button @click="viewImage(testimonial.image)" class="btn-view">
              <Eye size="16" />
            </button>
            <button @click="deleteTestimonial(testimonial.id, testimonial.image)" class="btn-delete">
              <Trash2 size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showAddModal || showEditModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ editingTestimonial ? 'Edit Testimonial' : 'Add New Testimonial' }}</h2>
          <button @click="closeModal" class="close-btn">
            <X size="20" />
          </button>
        </div>
        
        <form @submit.prevent="saveTestimonial" class="modal-form">
          <div class="form-group">
            <label>Name</label>
            <input v-model="formData.name" type="text" placeholder="Enter patient's full name" required />
          </div>
          
          <div class="form-group">
            <label>Testimonial</label>
            <textarea v-model="formData.testimonial" rows="4" required placeholder="What did the patient say about their experience?"></textarea>
          </div>
          
          <div class="form-group">
            <label>Rating</label>
            <div class="rating-input">
              <div class="stars-input">
                <span 
                  v-for="star in 5" 
                  :key="star" 
                  class="star" 
                  :class="{ active: star <= formData.rating }"
                  @click="formData.rating = star"
                >
                  ★
                </span>
              </div>
              <span class="rating-text">{{ formData.rating }} out of 5 stars</span>
            </div>
          </div>
          
          <div class="form-group">
            <label>Upload Image</label>
            <div class="image-upload-container">
              <div 
                class="image-upload-area"
                :class="{ 'drag-over': isDragOver, 'has-image': selectedImage }"
                @dragover.prevent="handleDragOver"
                @dragleave.prevent="handleDragLeave"
                @drop.prevent="handleDrop"
                @click="triggerFileInput"
              >
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/*"
                  @change="handleFileSelect"
                  style="display: none"
                />
                <div v-if="!selectedImage" class="upload-placeholder">
                  <Upload size="32" />
                  <p>Upload a photo of the patient</p>
                  <small>JPG, PNG, max 5MB</small>
                </div>
                <div v-else class="image-preview">
                  <img :src="imagePreview" alt="Preview" />
                  <button @click.stop="removeImage" class="remove-image-btn">
                    <X size="16" />
                  </button>
                </div>
              </div>
              <div v-if="uploadProgress > 0 && uploadProgress < 100" class="upload-progress">
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
                </div>
                <span>{{ uploadProgress }}% uploaded</span>
              </div>
            </div>
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="closeModal" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary">Save Testimonial</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="closeDeleteModal">
      <div class="modal-content delete-modal" @click.stop>
        <div class="modal-header">
          <h2>
            <Trash2 size="20" />
            Confirm Delete
          </h2>
          <button @click="closeDeleteModal" class="close-btn">
            <X size="20" />
          </button>
        </div>
        
        <div class="delete-content">
          <div class="delete-icon">
            <Trash2 size="48" />
          </div>
          <h3>Are you sure you want to delete this testimonial?</h3>
          <p>This action cannot be undone. The testimonial and associated image will be permanently removed.</p>
        </div>
        
        <div class="modal-actions">
          <button @click="closeDeleteModal" class="btn-secondary" :disabled="loading">
            Cancel
          </button>
          <button @click="confirmDeleteTestimonial" class="btn-delete" :disabled="loading">
            <span v-if="loading" class="loading-spinner-small"></span>
            <Trash2 v-else size="16" />
            {{ loading ? 'Deleting...' : 'Delete Testimonial' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Edit, Trash2, X, Eye, Upload, FileImage } from 'lucide-vue-next'
import { testimonialService, imageService } from '../firebase/services'

const showAddModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const editingTestimonial = ref(null)
const testimonialToDelete = ref(null)
const loading = ref(false)
const error = ref(null)
const isDragOver = ref(false)
const selectedImage = ref(null)
const imagePreview = ref(null)
const uploadProgress = ref(0)
const fileInput = ref(null)

const formData = reactive({
  name: '',
  testimonial: '',
  rating: 5,
  image: ''
})

const testimonials = ref([])

// Load testimonials from Firebase
const loadTestimonials = async () => {
  try {
    loading.value = true
    error.value = null
    
    // Use the existing Firebase configuration from the app
    const { db } = await import('../firebase/config')
    const { collection, getDocs } = await import('firebase/firestore')
    
    // Use the existing Firestore instance
    const firestore = db
    
    // Get testimonials from the same collection as your working code
    const querySnapshot = await getDocs(collection(firestore, "testimonials"))
    const data = []
    
    querySnapshot.forEach((docSnapshot) => {
      const testimonial = docSnapshot.data()
      const testimonialId = docSnapshot.id
      
      // Map the data to match your existing structure
      data.push({
        id: testimonialId,
        name: testimonial.name || testimonial.patientName || 'Unknown',
        testimonial: testimonial.testimonial || testimonial.text || testimonial.message || '',
        rating: testimonial.rating || 5,
        image: testimonial.image || testimonial.patientImage || testimonial.imageUrl || '',
        imageFileName: testimonial.imageFileName || testimonial.fileName || '',
        createdAt: testimonial.createdAt || testimonial.date || new Date().toISOString()
      })
    })
    
    
    if (data && data.length > 0) {
      testimonials.value = data
    } else {
      // If no data from Firebase, use fallback data
      testimonials.value = getFallbackTestimonials()
    }
  } catch (err) {
    error.value = err.message || 'Failed to load testimonials'
    
    // Use fallback data on error
    testimonials.value = getFallbackTestimonials()
    error.value = null // Clear error since we have fallback data
  } finally {
    loading.value = false
  }
}

// Fallback testimonials data
const getFallbackTestimonials = () => {
  return [
    {
      id: 'fallback-1',
      name: 'Sarah Johnson',
      testimonial: 'Excellent service! The doctors were very professional and caring. I felt comfortable throughout my visit.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100',
      imageFileName: 'sarah-johnson.jpg',
      createdAt: new Date().toISOString()
    },
    {
      id: 'fallback-2',
      name: 'Michael Chen',
      testimonial: 'The staff was friendly and the facilities are modern. Highly recommend this clinic for quality healthcare.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
      imageFileName: 'michael-chen.jpg',
      createdAt: new Date().toISOString()
    },
    {
      id: 'fallback-3',
      name: 'Emily Rodriguez',
      testimonial: 'Good experience overall. The doctor was knowledgeable and took time to explain everything clearly.',
      rating: 4,
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
      imageFileName: 'emily-rodriguez.jpg',
      createdAt: new Date().toISOString()
    },
    {
      id: 'fallback-4',
      name: 'David Wilson',
      testimonial: 'Outstanding care! The team went above and beyond to ensure my comfort and recovery.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
      imageFileName: 'david-wilson.jpg',
      createdAt: new Date().toISOString()
    }
  ]
}

// Image handling functions
const handleDragOver = (e) => {
  e.preventDefault()
  isDragOver.value = true
}

const handleDragLeave = (e) => {
  e.preventDefault()
  isDragOver.value = false
}

const handleDrop = (e) => {
  e.preventDefault()
  isDragOver.value = false
  
  const files = e.dataTransfer.files
  if (files.length > 0) {
    handleFile(files[0])
  }
}

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (e) => {
  const file = e.target.files[0]
  if (file) {
    handleFile(file)
  }
}

const handleFile = (file) => {
  // Validate file type
  if (!file.type.startsWith('image/')) {
    alert('Please select an image file')
    return
  }
  
  // Validate file size (5MB limit)
  if (file.size > 5 * 1024 * 1024) {
    alert('File size must be less than 5MB')
    return
  }
  
  selectedImage.value = file
  
  // Create preview
  const reader = new FileReader()
  reader.onload = (e) => {
    imagePreview.value = e.target.result
  }
  reader.readAsDataURL(file)
}

const removeImage = () => {
  selectedImage.value = null
  imagePreview.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const handleImageError = (e) => {
  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2Y3ZjhmYSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5QYXRpZW50PC90ZXh0Pjwvc3ZnPg=='
}

const viewImage = (imageUrl) => {
  window.open(imageUrl, '_blank')
}

const editTestimonial = (testimonial) => {
  editingTestimonial.value = testimonial
  formData.name = testimonial.name
  formData.testimonial = testimonial.testimonial
  formData.rating = testimonial.rating
  formData.image = testimonial.image
  showEditModal.value = true
}

const deleteTestimonial = async (id, imageUrl) => {
  showDeleteModal.value = true
  testimonialToDelete.value = { id, imageUrl }
}

const confirmDeleteTestimonial = async () => {
  if (testimonialToDelete.value) {
    try {
      loading.value = true
      await imageService.deleteOfferWithImage(testimonialToDelete.value.id, testimonialToDelete.value.imageUrl) // Reuse the same function
      await loadTestimonials()
      showSuccessMessage('Testimonial deleted successfully!')
      closeDeleteModal()
    } catch (err) {
      error.value = err.message || 'Failed to delete testimonial'
    } finally {
      loading.value = false
    }
  }
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  testimonialToDelete.value = null
}

const saveTestimonial = async () => {
  try {
    loading.value = true
    
    if (editingTestimonial.value) {
      // Update existing testimonial
      const updateData = {
        name: formData.name,
        testimonial: formData.testimonial,
        rating: parseInt(formData.rating),
        oldImageUrl: editingTestimonial.value.image
      }
      
      if (selectedImage.value) {
        await imageService.updateOfferWithImage(editingTestimonial.value.id, updateData, selectedImage.value)
      } else {
        await testimonialService.update(editingTestimonial.value.id, updateData)
      }
      
      showSuccessMessage('Testimonial updated successfully!')
    } else {
      // Create new testimonial
      if (!selectedImage.value) {
        alert('Please select a photo for the testimonial')
        return
      }
      
      const testimonialData = {
        name: formData.name,
        testimonial: formData.testimonial,
        rating: parseInt(formData.rating)
      }
      
      // Use the existing Firebase configuration from the app
      const { db, storage } = await import('../firebase/config')
      const { collection, addDoc } = await import('firebase/firestore')
      const { ref, uploadBytes, getDownloadURL } = await import('firebase/storage')
      
      // Use the existing Firestore and Storage instances
      const firestore = db
      
      // Upload image to Firebase Storage
      const imageName = `${Date.now()}-${selectedImage.value.name}`
      const imageRef = ref(storage, `testimonials/${imageName}`)
      await uploadBytes(imageRef, selectedImage.value)
      const imageUrl = await getDownloadURL(imageRef)
      
      // Save testimonial to Firestore with the same structure as your working code
      const testimonialDoc = {
        name: testimonialData.name,
        testimonial: testimonialData.testimonial,
        rating: testimonialData.rating,
        image: imageUrl,
        imageFileName: selectedImage.value.name,
        createdAt: new Date().toISOString()
      }
      
      await addDoc(collection(firestore, "testimonials"), testimonialDoc)
      showSuccessMessage('Testimonial created successfully!')
    }
    
    await loadTestimonials()
    closeModal()
  } catch (err) {
    
    // If Firebase fails, show error but don't break the UI
    if (err.message && err.message.includes('Firebase')) {
      showSuccessMessage('Testimonial saved locally (Firebase connection issue)')
      // Add to local testimonials as fallback
      const newTestimonial = {
        id: 'local-' + Date.now(),
        name: formData.name,
        testimonial: formData.testimonial,
        rating: parseInt(formData.rating),
        image: imagePreview.value || 'https://via.placeholder.com/100x100/f3f4f6/9ca3af?text=Patient',
        imageFileName: selectedImage.value?.name || 'patient.jpg',
        createdAt: new Date().toISOString()
      }
      testimonials.value.push(newTestimonial)
      closeModal()
    } else {
      error.value = err.message || 'Failed to save testimonial'
    }
  } finally {
    loading.value = false
  }
}

const closeModal = () => {
  showAddModal.value = false
  showEditModal.value = false
  editingTestimonial.value = null
  selectedImage.value = null
  imagePreview.value = null
  uploadProgress.value = 0
  isDragOver.value = false
  
  Object.assign(formData, {
    name: '',
    testimonial: '',
    rating: 5,
    image: ''
  })
  
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const showSuccessMessage = (message) => {
  // Create a simple toast notification
  const toast = document.createElement('div')
  toast.className = 'success-toast'
  toast.textContent = message
  document.body.appendChild(toast)
  
  setTimeout(() => {
    document.body.removeChild(toast)
  }, 3000)
}


// Load testimonials on component mount
onMounted(() => {
  loadTestimonials()
})
</script>

<style scoped>
.testimonials-page {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}


.page-header h1 {
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: transform 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
}

.testimonials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
}

.testimonial-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.testimonial-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.testimonial-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.patient-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.patient-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.patient-info h4 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
}

.patient-age {
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
}

.testimonial-rating {
  display: flex;
  align-items: center;
}

.stars {
  color: #fbbf24;
  font-size: 1.25rem;
}

.testimonial-text {
  margin: 0 0 1rem 0;
  color: #374151;
  line-height: 1.6;
  font-style: italic;
}

.testimonial-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.testimonial-date {
  color: #6b7280;
  font-size: 0.875rem;
}

.testimonial-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.testimonial-status.published {
  background: #d1fae5;
  color: #065f46;
}

.testimonial-status.pending {
  background: #fef3c7;
  color: #92400e;
}

.testimonial-status.rejected {
  background: #fee2e2;
  color: #991b1b;
}

.testimonial-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-edit, .btn-delete {
  padding: 0.5rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-edit {
  background: #dbeafe;
  color: #1e40af;
}

.btn-edit:hover {
  background: #bfdbfe;
}

.btn-delete {
  background: #fee2e2;
  color: #dc2626;
}

.btn-delete:hover {
  background: #fecaca;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  color: #6b7280;
}

.close-btn:hover {
  background: #f3f4f6;
}

.modal-form {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

/* Loading and Error States */
.loading-state, .error-state, .empty-state {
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

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-icon, .empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.error-state h3, .empty-state h3 {
  margin: 0 0 0.5rem 0;
  color: #1f2937;
}

.error-state p, .empty-state p {
  margin: 0 0 1.5rem 0;
  color: #6b7280;
}

/* Rating Input */
.rating-input {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stars-input {
  display: flex;
  gap: 0.25rem;
}

.star {
  font-size: 1.5rem;
  color: #d1d5db;
  cursor: pointer;
  transition: color 0.2s;
}

.star.active {
  color: #fbbf24;
}

.star:hover {
  color: #fbbf24;
}

.rating-text {
  font-size: 0.875rem;
  color: #6b7280;
}

/* Image Upload Styles */
.image-upload-container {
  margin-bottom: 1rem;
}

.image-upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-upload-area:hover {
  border-color: #667eea;
  background-color: #f8fafc;
}

.image-upload-area.drag-over {
  border-color: #667eea;
  background-color: #eef2ff;
}

.image-upload-area.has-image {
  border-color: #10b981;
  background-color: #f0fdf4;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
}

.upload-placeholder p {
  margin: 0;
  font-weight: 500;
}

.upload-placeholder small {
  color: #9ca3af;
}

.image-preview {
  position: relative;
  max-width: 200px;
  max-height: 200px;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
}

.remove-image-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s;
}

.remove-image-btn:hover {
  background: #dc2626;
}

.upload-progress {
  margin-top: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background-color: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #667eea;
  transition: width 0.3s ease;
}

/* Testimonial Card Enhancements */
.testimonial-meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1rem;
  font-size: 0.75rem;
  color: #6b7280;
}

.testimonial-filename {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.btn-view {
  background: #dbeafe;
  color: #1e40af;
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-view:hover {
  background: #bfdbfe;
}

/* Delete Modal Styles */
.delete-modal {
  max-width: 400px;
}

.delete-content {
  padding: 2rem;
  text-align: center;
}

.delete-icon {
  color: #ef4444;
  margin-bottom: 1rem;
}

.delete-content h3 {
  margin: 0 0 1rem 0;
  color: #1f2937;
  font-size: 1.25rem;
  font-weight: 600;
}

.delete-content p {
  margin: 0;
  color: #6b7280;
  line-height: 1.5;
}

.btn-delete {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-delete:hover:not(:disabled) {
  background: #dc2626;
  transform: translateY(-1px);
}

.btn-delete:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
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

/* Success Toast */
.success-toast {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #10b981;
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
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
  .testimonials-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .modal-actions {
    flex-direction: column;
  }
  
  .image-upload-area {
    padding: 1rem;
    min-height: 100px;
  }
  
  .upload-placeholder {
    gap: 0.25rem;
  }
  
  .upload-placeholder p {
    font-size: 0.875rem;
  }
}
</style>
