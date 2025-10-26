<template>
  <div class="offers-page">
    <div class="page-header">
      <h1>Offers Management</h1>
      <button @click="showAddModal = true" class="btn-primary">
        <Plus size="20" />
        Add New Offer
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading offers...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <h3>Error Loading Offers</h3>
      <p>{{ error }}</p>
      <button @click="loadOffers" class="btn-primary">Try Again</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="offers.length === 0" class="empty-state">
      <div class="empty-icon">📋</div>
      <h3>No Offers Yet</h3>
      <p>Create your first offer to get started</p>
      <button @click="showAddModal = true" class="btn-primary">Add First Offer</button>
    </div>

    <!-- Offers Grid -->
    <div v-else class="offers-grid">
      <div v-for="offer in offers" :key="offer.id" class="offer-card">
        <div class="offer-image">
          <img :src="offer.image" :alt="offer.title" @error="handleImageError" />
          <div class="offer-overlay">
            <button @click="viewImage(offer.image)" class="btn-view">
              <Eye size="16" />
              View
            </button>
          </div>
        </div>
        <div class="offer-content">
          <h3>{{ offer.title }}</h3>
          <p class="offer-description">{{ offer.description }}</p>
          <div class="offer-details">
            <span class="offer-discount">{{ offer.discount }}% OFF</span>
            <span class="offer-status" :class="offer.status">{{ offer.status }}</span>
          </div>
          <div class="offer-meta">
            <span v-if="offer.imageFileName" class="offer-filename">
              <FileImage size="12" />
              {{ offer.imageFileName }}
            </span>
            <span v-if="offer.imageSize" class="offer-size">
              {{ formatFileSize(offer.imageSize) }}
            </span>
          </div>
          <div class="offer-actions">
            <button @click="editOffer(offer)" class="btn-edit">
              <Edit size="16" />
            </button>
            <button @click="deleteOffer(offer.id, offer.image)" class="btn-delete">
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
          <h2>{{ editingOffer ? 'Edit Offer' : 'Add New Offer' }}</h2>
          <button @click="closeModal" class="close-btn">
            <X size="20" />
          </button>
        </div>
        
        <form @submit.prevent="saveOffer" class="modal-form">
          <div class="form-group">
            <label>Title</label>
            <input v-model="formData.title" type="text" required />
          </div>
          
          <div class="form-group">
            <label>Description</label>
            <textarea v-model="formData.description" rows="3" required></textarea>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Discount (%)</label>
              <input v-model="formData.discount" type="number" min="1" max="100" required />
            </div>
            
            <div class="form-group">
              <label>Status</label>
              <select v-model="formData.status" required>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          
          <div class="form-group">
            <label>Image Upload</label>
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
                  <p>Click to upload or drag and drop</p>
                  <small>PNG, JPG, GIF up to 10MB</small>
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
            <button type="submit" class="btn-primary">Save Offer</button>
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
          <h3>Are you sure you want to delete this offer?</h3>
          <p>This action cannot be undone. The offer and its associated image will be permanently removed.</p>
        </div>
        
        <div class="modal-actions">
          <button @click="closeDeleteModal" class="btn-secondary" :disabled="loading">
            Cancel
          </button>
          <button @click="confirmDeleteOffer" class="btn-delete" :disabled="loading">
            <span v-if="loading" class="loading-spinner-small"></span>
            <Trash2 v-else size="16" />
            {{ loading ? 'Deleting...' : 'Delete Offer' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { Plus, Edit, Trash2, X, Eye, Upload, FileImage } from 'lucide-vue-next'
import { offerService, imageService } from '../firebase/services'

const showAddModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const editingOffer = ref(null)
const offerToDelete = ref(null)
const loading = ref(false)
const error = ref(null)
const isDragOver = ref(false)
const selectedImage = ref(null)
const imagePreview = ref(null)
const uploadProgress = ref(0)
const fileInput = ref(null)

const formData = reactive({
  title: '',
  description: '',
  discount: '',
  status: 'active',
  image: ''
})

const offers = ref([])

// Load offers from Firebase
const loadOffers = async () => {
  try {
    loading.value = true
    error.value = null
    const data = await offerService.getAll()
    offers.value = data
  } catch (err) {
    error.value = err.message || 'Failed to load offers'
    console.error('Error loading offers:', err)
  } finally {
    loading.value = false
  }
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
  
  // Validate file size (10MB limit)
  if (file.size > 10 * 1024 * 1024) {
    alert('File size must be less than 10MB')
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
  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y3ZjhmYSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBub3QgZm91bmQ8L3RleHQ+PC9zdmc+'
}

const viewImage = (imageUrl) => {
  window.open(imageUrl, '_blank')
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const editOffer = (offer) => {
  editingOffer.value = offer
  formData.title = offer.title
  formData.description = offer.description
  formData.discount = offer.discount
  formData.status = offer.status
  formData.image = offer.image
  showEditModal.value = true
}

const deleteOffer = async (id, imageUrl) => {
  showDeleteModal.value = true
  offerToDelete.value = { id, imageUrl }
}

const confirmDeleteOffer = async () => {
  if (offerToDelete.value) {
    try {
      loading.value = true
      await imageService.deleteOfferWithImage(offerToDelete.value.id, offerToDelete.value.imageUrl)
      await loadOffers()
      showSuccessMessage('Offer deleted successfully!')
      closeDeleteModal()
    } catch (err) {
      error.value = err.message || 'Failed to delete offer'
      console.error('Error deleting offer:', err)
    } finally {
      loading.value = false
    }
  }
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  offerToDelete.value = null
}

const saveOffer = async () => {
  try {
    loading.value = true
    
    if (editingOffer.value) {
      // Update existing offer
      const updateData = {
        title: formData.title,
        description: formData.description,
        discount: parseInt(formData.discount),
        status: formData.status,
        oldImageUrl: editingOffer.value.image
      }
      
      if (selectedImage.value) {
        await imageService.updateOfferWithImage(editingOffer.value.id, updateData, selectedImage.value)
      } else {
        await offerService.update(editingOffer.value.id, updateData)
      }
      
      showSuccessMessage('Offer updated successfully!')
    } else {
      // Create new offer
      if (!selectedImage.value) {
        alert('Please select an image for the offer')
        return
      }
      
      const offerData = {
        title: formData.title,
        description: formData.description,
        discount: parseInt(formData.discount),
        status: formData.status
      }
      
      await imageService.createOfferWithImage(offerData, selectedImage.value)
      showSuccessMessage('Offer created successfully!')
    }
    
    await loadOffers()
    closeModal()
  } catch (err) {
    error.value = err.message || 'Failed to save offer'
    console.error('Error saving offer:', err)
  } finally {
    loading.value = false
  }
}

const closeModal = () => {
  showAddModal.value = false
  showEditModal.value = false
  editingOffer.value = null
  selectedImage.value = null
  imagePreview.value = null
  uploadProgress.value = 0
  isDragOver.value = false
  
  Object.assign(formData, {
    title: '',
    description: '',
    discount: '',
    status: 'active',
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

// Load offers on component mount
onMounted(() => {
  loadOffers()
})
</script>

<style scoped>
.offers-page {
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

.offers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.offer-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.offer-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.offer-image {
  height: 200px;
  overflow: hidden;
}

.offer-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.offer-content {
  padding: 1.5rem;
}

.offer-content h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.offer-description {
  margin: 0 0 1rem 0;
  color: #6b7280;
  line-height: 1.5;
}

.offer-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.offer-discount {
  background: #fef3c7;
  color: #92400e;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.875rem;
}

.offer-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.offer-status.active {
  background: #d1fae5;
  color: #065f46;
}

.offer-status.inactive {
  background: #fee2e2;
  color: #991b1b;
}

.offer-actions {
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

/* Offer Card Enhancements */
.offer-card {
  position: relative;
  overflow: hidden;
}

.offer-image {
  position: relative;
  overflow: hidden;
}

.offer-image img {
  transition: transform 0.3s ease;
}

.offer-card:hover .offer-image img {
  transform: scale(1.05);
}

.offer-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.offer-card:hover .offer-overlay {
  opacity: 1;
}

.btn-view {
  background: rgba(255, 255, 255, 0.9);
  color: #1f2937;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s;
}

.btn-view:hover {
  background: white;
  transform: translateY(-2px);
}

.offer-meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1rem;
  font-size: 0.75rem;
  color: #6b7280;
}

.offer-filename, .offer-size {
  display: flex;
  align-items: center;
  gap: 0.25rem;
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
  .offers-grid {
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
