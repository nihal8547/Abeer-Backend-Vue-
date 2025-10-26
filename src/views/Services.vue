<template>
  <div class="services-page">
    <!-- Add Service Button -->
    <div class="add-service-container">
      <button @click="showAddForm = true" class="add-service-btn">
        <i class="fas fa-plus"></i>
        Add New Service
      </button>
    </div>

    <!-- Add/Edit Service Modal -->
    <div v-if="showAddForm || editingService" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>
            <i class="fas fa-edit"></i>
            {{ editingService ? 'Edit Service' : 'Add New Service' }}
          </h3>
          <button @click="closeModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <form @submit.prevent="handleSubmit" class="service-form">
          <div class="form-row">
            <div class="form-group">
              <label for="serviceName">Service Name *</label>
              <input
                id="serviceName"
                v-model="formData.name"
                type="text"
                placeholder="Enter service name"
                required
                :disabled="loading"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="serviceDescription">Service Description *</label>
              <textarea
                id="serviceDescription"
                v-model="formData.description"
                placeholder="Enter service description"
                rows="4"
                required
                :disabled="loading"
              ></textarea>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="serviceImage">Service Image {{ editingService ? '(Optional)' : '*' }}</label>
              <input
                id="serviceImage"
                ref="imageInput"
                type="file"
                accept="image/*"
                @change="handleImageChange"
                :disabled="loading"
              />
              <div v-if="imagePreview" class="image-preview">
                <img :src="imagePreview" alt="Preview" />
                <button type="button" @click="removeImagePreview" class="remove-preview">
                  <i class="fas fa-times"></i>
                </button>
              </div>
              <div v-if="editingService && currentService?.imageUrl && !imagePreview" class="current-image">
                <label>Current Image:</label>
                <img :src="currentService.imageUrl" alt="Current" />
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" @click="closeModal" class="btn-cancel" :disabled="loading">
              Cancel
            </button>
            <button type="submit" class="btn-submit" :disabled="loading">
              <span v-if="loading" class="loading-spinner"></span>
              <i v-else class="fas fa-save"></i>
              {{ loading ? 'Saving...' : (editingService ? 'Update Service' : 'Add Service') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Services Grid -->
    <div class="services-container">
      <!-- Loading State -->
      <div v-if="loading && services.length === 0" class="loading-state">
        <div class="loading-spinner-large"></div>
        <p>Loading services...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="services.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-cogs"></i>
        </div>
        <h3>No Services Found</h3>
        <p>Start by adding your first service to get started.</p>
        <button @click="showAddForm = true" class="add-first-service-btn">
          <i class="fas fa-plus"></i>
          Add Your First Service
        </button>
      </div>

      <!-- Services Grid -->
      <div v-else class="services-grid">
        <div
          v-for="service in services"
          :key="service.id"
          class="service-card"
        >
          <div class="service-image-container">
            <img
              :src="service.imageUrl"
              :alt="service.name"
              class="service-image"
              @error="handleImageError"
            />
            <div class="service-overlay">
              <button @click="viewService(service)" class="view-btn" title="View Details">
                <i class="fas fa-eye"></i>
              </button>
              <button @click="editService(service)" class="edit-btn" title="Edit Service">
                <i class="fas fa-edit"></i>
              </button>
              <button @click="confirmDelete(service)" class="delete-btn" title="Delete Service">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          
          <div class="service-content">
            <h3 class="service-title">{{ service.name }}</h3>
            <p class="service-description">{{ service.description }}</p>
            <div class="service-meta">
              <span class="created-date">
                <i class="fas fa-calendar"></i>
                {{ formatDate(service.createdAt) }}
              </span>
            </div>
            <div class="service-actions">
              <button @click="viewService(service)" class="action-btn view-action" title="View Image">
                <i class="fas fa-eye"></i>
                View
              </button>
              <button @click="editService(service)" class="action-btn edit-action" title="Edit Service">
                <i class="fas fa-edit"></i>
                Edit
              </button>
              <button @click="confirmDelete(service)" class="action-btn delete-action" title="Delete Service">
                <i class="fas fa-trash"></i>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="closeDeleteModal">
      <div class="modal-content delete-modal" @click.stop>
        <div class="modal-header">
          <h3>
            <i class="fas fa-trash"></i>
            Confirm Delete
          </h3>
          <button @click="closeDeleteModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="delete-content">
          <div class="delete-icon">
            <i class="fas fa-trash"></i>
          </div>
          <h4>Are you sure you want to delete this service?</h4>
          <p><strong>"{{ serviceToDelete?.name }}"</strong></p>
          <p class="warning-text">This action cannot be undone. The service and its associated image will be permanently removed.</p>
        </div>
        
        <div class="form-actions">
          <button @click="closeDeleteModal" class="btn-cancel" :disabled="loading">
            Cancel
          </button>
          <button @click="deleteService" class="btn-delete" :disabled="loading">
            <span v-if="loading" class="loading-spinner"></span>
            <i v-else class="fas fa-trash"></i>
            {{ loading ? 'Deleting...' : 'Delete Service' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Success/Error Notifications -->
    <div v-if="notification.show" class="notification" :class="notification.type">
      <i :class="notification.icon"></i>
      <span>{{ notification.message }}</span>
      <button @click="hideNotification" class="close-notification">
        <i class="fas fa-times"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { serviceService, imageService } from '../firebase/services'

// Reactive data
const services = ref([])
const loading = ref(false)
const showAddForm = ref(false)
const editingService = ref(null)
const showDeleteModal = ref(false)
const serviceToDelete = ref(null)
const imageInput = ref(null)
const imagePreview = ref(null)

// Form data
const formData = reactive({
  name: '',
  description: '',
  imageFile: null
})

// Current service being edited
const currentService = ref(null)

// Notification system
const notification = reactive({
  show: false,
  message: '',
  type: 'success',
  icon: 'fas fa-check-circle'
})

// Load services on component mount
onMounted(async () => {
  await loadServices()
})

// Load services from Firebase
const loadServices = async () => {
  try {
    loading.value = true
    const servicesData = await serviceService.getAll()
    services.value = servicesData
  } catch (error) {
    console.error('Error loading services:', error)
    showNotification('Failed to load services. Please try again.', 'error')
  } finally {
    loading.value = false
  }
}

// Handle image selection
const handleImageChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    formData.imageFile = file
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

// Remove image preview
const removeImagePreview = () => {
  imagePreview.value = null
  formData.imageFile = null
  if (imageInput.value) {
    imageInput.value.value = ''
  }
}

// Handle image error
const handleImageError = (event) => {
  event.target.src = '/placeholder-image.jpg' // Fallback image
}

// View service
const viewService = (service) => {
  // Open service image in new tab for better viewing
  if (service.imageUrl) {
    window.open(service.imageUrl, '_blank')
  }
}

// Edit service
const editService = (service) => {
  editingService.value = service.id
  currentService.value = service
  formData.name = service.name
  formData.description = service.description
  formData.imageFile = null
  imagePreview.value = null
  showAddForm.value = true
}

// Confirm delete
const confirmDelete = (service) => {
  serviceToDelete.value = service
  showDeleteModal.value = true
}

// Close modal
const closeModal = () => {
  showAddForm.value = false
  editingService.value = null
  currentService.value = null
  formData.name = ''
  formData.description = ''
  formData.imageFile = null
  imagePreview.value = null
  if (imageInput.value) {
    imageInput.value.value = ''
  }
}

// Close delete modal
const closeDeleteModal = () => {
  showDeleteModal.value = false
  serviceToDelete.value = null
}

// Handle form submission
const handleSubmit = async () => {
  try {
    loading.value = true

    if (!formData.name.trim() || !formData.description.trim()) {
      showNotification('Please fill in all required fields.', 'error')
      return
    }

    const serviceData = {
      name: formData.name.trim(),
      description: formData.description.trim()
    }

    if (editingService.value) {
      // Update existing service
      if (formData.imageFile) {
        serviceData.oldImageUrl = currentService.value.imageUrl
        await imageService.updateServiceWithImage(editingService.value, serviceData, formData.imageFile)
      } else {
        await serviceService.update(editingService.value, serviceData)
      }
      showNotification('Service updated successfully!', 'success')
    } else {
      // Create new service
      if (!formData.imageFile) {
        showNotification('Please select an image for the service.', 'error')
        return
      }
      await imageService.createServiceWithImage(serviceData, formData.imageFile)
      showNotification('Service added successfully!', 'success')
    }

    await loadServices()
    closeModal()
  } catch (error) {
    console.error('Error saving service:', error)
    showNotification('Failed to save service. Please try again.', 'error')
  } finally {
    loading.value = false
  }
}

// Delete service
const deleteService = async () => {
  try {
    loading.value = true
    await imageService.deleteServiceWithImage(serviceToDelete.value.id, serviceToDelete.value.imageUrl)
    showNotification('Service deleted successfully!', 'success')
    await loadServices()
    closeDeleteModal()
  } catch (error) {
    console.error('Error deleting service:', error)
    showNotification('Failed to delete service. Please try again.', 'error')
  } finally {
    loading.value = false
  }
}

// Show notification
const showNotification = (message, type = 'success') => {
  notification.show = true
  notification.message = message
  notification.type = type
  notification.icon = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'
  
  setTimeout(() => {
    hideNotification()
  }, 5000)
}

// Hide notification
const hideNotification = () => {
  notification.show = false
}

// Format date
const formatDate = (timestamp) => {
  if (!timestamp) return 'Unknown'
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}
</script>

<style scoped>
.services-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 2rem;
}

.add-service-container {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 2rem;
}

.add-service-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  border: none;
  padding: 0.875rem 1.5rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
}

.add-service-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(59, 130, 246, 0.3);
}

.services-container {
  max-width: 1200px;
  margin: 0 auto;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.loading-spinner-large {
  width: 48px;
  height: 48px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 4rem;
  color: #cbd5e1;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #64748b;
  margin-bottom: 2rem;
}

.add-first-service-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.add-first-service-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
}

.service-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
}

.service-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.service-image-container {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.service-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.service-card:hover .service-image {
  transform: scale(1.05);
}

.service-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.service-card:hover .service-overlay {
  opacity: 1;
}

.view-btn, .edit-btn, .delete-btn {
  background: rgba(255, 255, 255, 0.15);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.75rem;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  font-size: 1rem;
  min-width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.view-btn:hover {
  background: rgba(16, 185, 129, 0.8);
  border-color: rgba(16, 185, 129, 0.8);
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.edit-btn:hover {
  background: rgba(59, 130, 246, 0.8);
  border-color: rgba(59, 130, 246, 0.8);
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.delete-btn:hover {
  background: rgba(239, 68, 68, 0.8);
  border-color: rgba(239, 68, 68, 0.8);
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.service-content {
  padding: 1.5rem;
}

.service-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 0.75rem 0;
}

.service-description {
  color: #64748b;
  line-height: 1.6;
  margin: 0 0 1rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.service-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #94a3b8;
}

.created-date i {
  margin-right: 0.25rem;
}

.service-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.action-btn {
  flex: 1;
  padding: 0.5rem 0.75rem;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
}

.view-action {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.view-action:hover {
  background: #dcfce7;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(16, 185, 129, 0.2);
}

.edit-action {
  background: #eff6ff;
  color: #1e40af;
  border: 1px solid #bfdbfe;
}

.edit-action:hover {
  background: #dbeafe;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(59, 130, 246, 0.2);
}

.delete-action {
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

.delete-action:hover {
  background: #fee2e2;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(239, 68, 68, 0.2);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h3 {
  margin: 0;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: #f1f5f9;
  color: #1e293b;
}

.service-form {
  padding: 1.5rem;
}

.form-row {
  margin-bottom: 1.5rem;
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

.form-group input,
.form-group textarea {
  padding: 0.875rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: #f9fafb;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  background: white;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group input:disabled,
.form-group textarea:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.image-preview {
  position: relative;
  margin-top: 0.5rem;
}

.image-preview img {
  width: 100%;
  max-width: 200px;
  height: 150px;
  object-fit: cover;
  border-radius: 8px;
  border: 2px solid #e5e7eb;
}

.remove-preview {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
}

.current-image {
  margin-top: 0.5rem;
}

.current-image img {
  width: 100%;
  max-width: 200px;
  height: 150px;
  object-fit: cover;
  border-radius: 8px;
  border: 2px solid #e5e7eb;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.btn-cancel,
.btn-submit,
.btn-delete {
  padding: 0.875rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  font-size: 1rem;
}

.btn-cancel {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.btn-cancel:hover {
  background: #e2e8f0;
  color: #475569;
}

.btn-submit {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.btn-submit:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
}

.btn-delete {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
}

.btn-delete:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(239, 68, 68, 0.3);
}

.delete-modal {
  max-width: 450px;
}

.delete-content {
  padding: 2rem;
  text-align: center;
}

.delete-icon {
  font-size: 3rem;
  color: #ef4444;
  margin-bottom: 1rem;
}

.delete-content h4 {
  margin: 0 0 1rem 0;
  color: #1e293b;
  font-size: 1.25rem;
  font-weight: 600;
}

.delete-content p {
  margin: 0 0 1rem 0;
  color: #374151;
  font-size: 1rem;
}

.warning-text {
  color: #ef4444;
  font-weight: 600;
  font-size: 0.875rem;
  margin-top: 1rem;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* Notification Styles */
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  color: white;
  z-index: 1001;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 300px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  animation: slideIn 0.3s ease-out;
}

.notification.success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.notification.error {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.close-notification {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  margin-left: auto;
}

.close-notification:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Animations */
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes slideIn {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

/* Responsive Design */
@media (max-width: 768px) {
  .services-page {
    padding: 1rem;
  }
  
  .add-service-container {
    justify-content: center;
    margin-bottom: 1.5rem;
  }
  
  .services-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .modal-content {
    margin: 1rem;
    max-height: calc(100vh - 2rem);
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .btn-cancel,
  .btn-submit,
  .btn-delete {
    width: 100%;
    justify-content: center;
  }
  
  .service-actions {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .action-btn {
    width: 100%;
    padding: 0.75rem;
  }
  
  .service-overlay {
    gap: 0.5rem;
  }
  
  .view-btn, .edit-btn, .delete-btn {
    min-width: 40px;
    height: 40px;
    font-size: 0.875rem;
  }
}
</style>
