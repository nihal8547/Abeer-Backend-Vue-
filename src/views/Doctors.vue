<template>
  <div class="doctors-page">
    <div class="page-header">
      <h1>Doctors Management</h1>
      <div class="header-actions">
        <div class="search-container">
          <input 
            v-model="searchTerm" 
            @input="filterDoctors" 
            type="text" 
            placeholder="Search doctors..." 
            class="search-input"
          />
          <Search size="16" class="search-icon" />
        </div>
        <button @click="exportToExcel" class="btn-export">
          <Download size="20" />
          Export Excel
        </button>
        <button @click="showAddModal = true" class="btn-primary">
          <Plus size="20" />
          Add New Doctor
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading doctors...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <h3>Error Loading Doctors</h3>
      <p>{{ error }}</p>
      <button @click="loadDoctors" class="btn-primary">Try Again</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredDoctors.length === 0 && !searchTerm" class="empty-state">
      <div class="empty-icon">👨‍⚕️</div>
      <h3>No Doctors Yet</h3>
      <p>Add your first doctor to get started</p>
      <button @click="showAddModal = true" class="btn-primary">Add First Doctor</button>
    </div>

    <!-- No Search Results -->
    <div v-else-if="filteredDoctors.length === 0 && searchTerm" class="empty-state">
      <div class="empty-icon">🔍</div>
      <h3>No Doctors Found</h3>
      <p>No doctors match your search criteria</p>
      <button @click="searchTerm = ''; filterDoctors()" class="btn-secondary">Clear Search</button>
    </div>

    <!-- Doctors Grid -->
    <div v-else class="doctors-grid">
      <div v-for="doctor in filteredDoctors" :key="doctor.id" class="doctor-card">
        <div class="doctor-image">
          <img 
            :src="getDoctorImage(doctor)" 
            :alt="doctor.name" 
            @error="handleImageError" 
            @load="handleImageLoad"
            loading="lazy"
          />
          <!-- Debug info -->
          <div style="position: absolute; top: 5px; left: 5px; background: rgba(0,0,0,0.7); color: white; padding: 2px 5px; font-size: 10px; border-radius: 3px;">
            {{ getDoctorImage(doctor).substring(0, 30) }}...
          </div>
          <div class="doctor-overlay">
            <button @click="viewImage(getDoctorImage(doctor))" class="btn-view">
              <Eye size="16" />
              View
            </button>
          </div>
        </div>
        <div class="doctor-content">
          <h3>{{ doctor.name }}</h3>
          <div class="specialization-badge">
            <span class="specialization-text">{{ doctor.specialty || doctor.specialization || 'General Practice' }}</span>
          </div>
          <p class="doctor-license">License: {{ doctor.license }}</p>
          
          <!-- Additional Doctor Information -->
          <div class="doctor-details" v-if="doctor.experience || doctor.education">
            <div class="detail-item" v-if="doctor.experience">
              <span class="detail-label">Experience:</span>
              <span class="detail-value">{{ doctor.experience }}</span>
            </div>
            <div class="detail-item" v-if="doctor.education">
              <span class="detail-label">Education:</span>
              <span class="detail-value">{{ doctor.education }}</span>
            </div>
          </div>
          
          <div class="doctor-meta" v-if="doctor.imageFileName">
            <span class="doctor-filename">
              <FileImage size="12" />
              {{ doctor.imageFileName }}
            </span>
          </div>
          <div class="doctor-actions">
            <button @click="editDoctor(doctor)" class="btn-edit">
              <Edit size="16" />
            </button>
            <button @click="changeImage(doctor)" class="btn-secondary">
              <Camera size="16" />
            </button>
            <button @click="deleteDoctor(doctor.id, doctor.image)" class="btn-delete">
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
          <h2>{{ editingDoctor ? 'Edit Doctor' : 'Add New Doctor' }}</h2>
          <button @click="closeModal" class="close-btn">
            <X size="20" />
          </button>
        </div>
        
        <form @submit.prevent="saveDoctor" class="modal-form">
          <div class="form-group">
            <label>Doctor Name</label>
            <input v-model="formData.name" type="text" placeholder="Enter doctor's full name" required />
          </div>
          
          <div class="form-group">
            <label>Specialization</label>
            <input v-model="formData.specialty" type="text" placeholder="e.g., Cardiologist, Dentist, General Practice" required />
          </div>
          
          <div class="form-group">
            <label>License Number</label>
            <input v-model="formData.license" type="text" placeholder="Enter medical license number" required />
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
                  <p>Upload a professional photo of the doctor</p>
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
            <button type="button" @click="closeModal" class="btn-secondary" :disabled="submitting">Cancel</button>
            <button type="submit" class="btn-primary" :disabled="submitting">
              <span v-if="submitting" class="loading-spinner-small"></span>
              <span v-if="uploading">Uploading... {{ uploadProgress }}%</span>
              <span v-else-if="submitting">Saving...</span>
              <span v-else>Save Doctor</span>
            </button>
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
          <h3>Are you sure you want to delete this doctor?</h3>
          <p>This action cannot be undone. The doctor profile and associated image will be permanently removed.</p>
        </div>
        
        <div class="modal-actions">
          <button @click="closeDeleteModal" class="btn-secondary" :disabled="loading">
            Cancel
          </button>
          <button @click="confirmDeleteDoctor" class="btn-delete" :disabled="loading">
            <span v-if="loading" class="loading-spinner-small"></span>
            <Trash2 v-else size="16" />
            {{ loading ? 'Deleting...' : 'Delete Doctor' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { Plus, Edit, Trash2, X, Eye, Upload, FileImage, Search, Camera, Download } from 'lucide-vue-next'
import { doctorService, imageService } from '../firebase/services'
import * as XLSX from 'xlsx'

const showAddModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const editingDoctor = ref(null)
const doctorToDelete = ref(null)
const loading = ref(false)
const error = ref(null)
const searchTerm = ref('')
const isDragOver = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)
const submitting = ref(false)
const selectedImage = ref(null)
const imagePreview = ref(null)
const fileInput = ref(null)

const formData = reactive({
  name: '',
  specialty: '',
  license: '',
  image: ''
})

const doctors = ref([])

// Computed property for filtered doctors
const filteredDoctors = computed(() => {
  if (!searchTerm.value) return doctors.value
  
  return doctors.value.filter(doctor => 
    doctor.name.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
    doctor.specialty.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
    doctor.license?.toLowerCase().includes(searchTerm.value.toLowerCase())
  )
})

// Load doctors from Firebase
const loadDoctors = async () => {
  try {
    loading.value = true
    error.value = null
    const data = await doctorService.getAll()
    
    // If no data from Firebase, add some sample data for testing
    if (!data || data.length === 0) {
      doctors.value = [
        {
          id: 'sample-1',
          name: 'Dr. Sarah Johnson',
          specialty: 'Cardiologist',
          license: 'MD12345',
          image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop&crop=face',
          experience: '10 years',
          education: 'Harvard Medical School',
          phone: '+1-555-0101',
          email: 'sarah.johnson@clinic.com',
          address: '123 Medical Center, Boston, MA',
          department: 'Cardiology',
          qualification: 'MD, PhD',
          consultationFee: '$200',
          availability: 'Mon-Fri 9AM-5PM',
          languages: 'English, Spanish',
          bio: 'Experienced cardiologist specializing in heart disease treatment and prevention.',
          status: 'Active'
        },
        {
          id: 'sample-2',
          name: 'Dr. Michael Chen',
          specialty: 'Dermatologist',
          license: 'MD67890',
          image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=face',
          experience: '8 years',
          education: 'Johns Hopkins University',
          phone: '+1-555-0102',
          email: 'michael.chen@clinic.com',
          address: '456 Skin Care Center, Baltimore, MD',
          department: 'Dermatology',
          qualification: 'MD, Board Certified',
          consultationFee: '$150',
          availability: 'Mon-Thu 8AM-4PM',
          languages: 'English, Mandarin',
          bio: 'Board-certified dermatologist with expertise in skin cancer treatment and cosmetic dermatology.',
          status: 'Active'
        },
        {
          id: 'sample-3',
          name: 'Dr. Emily Davis',
          specialty: 'Pediatrician',
          license: 'MD54321',
          image: 'https://images.unsplash.com/photo-1594824388852-4b1b3b3b3b3b?w=300&h=300&fit=crop&crop=face',
          experience: '12 years',
          education: 'Stanford Medical School',
          phone: '+1-555-0103',
          email: 'emily.davis@clinic.com',
          address: '789 Children\'s Hospital, Palo Alto, CA',
          department: 'Pediatrics',
          qualification: 'MD, FAAP',
          consultationFee: '$180',
          availability: 'Mon-Fri 7AM-6PM',
          languages: 'English, French',
          bio: 'Pediatric specialist with 12 years of experience in child health and development.',
          status: 'Active'
        }
      ]
    } else {
      doctors.value = data
    }
  } catch (err) {
    error.value = err.message || 'Failed to load doctors'
    // Add sample data on error for testing
      doctors.value = [
        {
          id: 'sample-1',
          name: 'Dr. Sarah Johnson',
          specialty: 'Cardiologist',
          license: 'MD12345',
          image: '',
          experience: '10 years',
          education: 'Harvard Medical School'
        },
        {
          id: 'sample-2',
          name: 'Dr. Michael Chen',
          specialty: 'Dermatologist',
          license: 'MD67890',
          image: '',
          experience: '8 years',
          education: 'Johns Hopkins University'
        }
      ]
  } finally {
    loading.value = false
  }
}

// Search functionality
const filterDoctors = () => {
  // This is handled by the computed property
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

// Get doctor image with fallback
const getDoctorImage = (doctor) => {
  console.log('Getting image for doctor:', doctor.name, 'Image URL:', doctor.image)
  if (doctor.image && doctor.image.trim() !== '') {
    console.log('Using provided image:', doctor.image)
    return doctor.image
  }
  // Return a placeholder image if no image is provided
  const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=667eea&color=fff&size=300&bold=true`
  console.log('Using fallback image:', fallbackUrl)
  return fallbackUrl
}

const handleImageError = (e) => {
  console.log('Image error for:', e.target.alt, 'Original src:', e.target.src)
  // Set a fallback image
  const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(e.target.alt)}&background=667eea&color=fff&size=300&bold=true`
  console.log('Setting fallback image:', fallbackUrl)
  e.target.src = fallbackUrl
  e.target.style.opacity = '0.8'
}

const handleImageLoad = (e) => {
  e.target.style.opacity = '1'
}

const viewImage = (imageUrl) => {
  window.open(imageUrl, '_blank')
}

const changeImage = (doctor) => {
  editingDoctor.value = doctor
  formData.name = doctor.name
  formData.specialty = doctor.specialty || doctor.specialization || ''
  formData.license = doctor.license
  formData.image = doctor.image
  showEditModal.value = true
}

const editDoctor = (doctor) => {
  editingDoctor.value = doctor
  formData.name = doctor.name
  formData.specialty = doctor.specialty || doctor.specialization || ''
  formData.license = doctor.license
  formData.image = doctor.image
  showEditModal.value = true
}

const deleteDoctor = async (id, imageUrl) => {
  showDeleteModal.value = true
  doctorToDelete.value = { id, imageUrl }
}

const confirmDeleteDoctor = async () => {
  if (doctorToDelete.value) {
    try {
      loading.value = true
      await imageService.deleteDoctorWithImage(doctorToDelete.value.id, doctorToDelete.value.imageUrl)
      await loadDoctors()
      showSuccessMessage('Doctor deleted successfully!')
      closeDeleteModal()
    } catch (err) {
      error.value = err.message || 'Failed to delete doctor'
      console.error('Error deleting doctor:', err)
    } finally {
      loading.value = false
    }
  }
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  doctorToDelete.value = null
}

const saveDoctor = async () => {
  try {
    submitting.value = true
    loading.value = true
    
    if (editingDoctor.value) {
      // Update existing doctor
      const updateData = {
        name: formData.name,
        specialty: formData.specialty,
        license: formData.license,
        oldImageUrl: editingDoctor.value.image
      }
      
      if (selectedImage.value) {
        uploading.value = true
        uploadProgress.value = 0
        await imageService.updateDoctorWithImage(editingDoctor.value.id, updateData, selectedImage.value)
        uploading.value = false
      } else {
        await doctorService.update(editingDoctor.value.id, updateData)
      }
      
      showSuccessMessage('Doctor updated successfully!')
    } else {
      // Create new doctor
      if (!selectedImage.value) {
        alert('Please select a photo for the doctor')
        return
      }
      
      uploading.value = true
      uploadProgress.value = 0
      
      const doctorData = {
        name: formData.name,
        specialty: formData.specialty,
        license: formData.license
      }
      
      await imageService.createDoctorWithImage(doctorData, selectedImage.value)
      showSuccessMessage('Doctor created successfully!')
    }
    
    await loadDoctors()
    closeModal()
  } catch (err) {
    error.value = err.message || 'Failed to save doctor'
    console.error('Error saving doctor:', err)
  } finally {
    loading.value = false
    submitting.value = false
    uploading.value = false
    uploadProgress.value = 0
  }
}

const closeModal = () => {
  showAddModal.value = false
  showEditModal.value = false
  editingDoctor.value = null
  selectedImage.value = null
  imagePreview.value = null
  uploadProgress.value = 0
  isDragOver.value = false
  
  Object.assign(formData, {
    name: '',
    specialty: '',
    license: '',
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

// Export doctors to Excel
const exportToExcel = () => {
  try {
    // Prepare data for Excel export
    const exportData = filteredDoctors.value.map(doctor => ({
      'Doctor Name': doctor.name || 'N/A',
      'Specialization': doctor.specialty || doctor.specialization || 'General Practice',
      'License Number': doctor.license || 'N/A',
      'Experience': doctor.experience || 'N/A',
      'Education': doctor.education || 'N/A',
      'Phone': doctor.phone || 'N/A',
      'Email': doctor.email || 'N/A',
      'Address': doctor.address || 'N/A',
      'Department': doctor.department || 'N/A',
      'Qualification': doctor.qualification || 'N/A',
      'Consultation Fee': doctor.consultationFee || 'N/A',
      'Availability': doctor.availability || 'N/A',
      'Languages': doctor.languages || 'N/A',
      'Bio': doctor.bio || 'N/A',
      'Image URL': doctor.image || 'N/A',
      'Image File Name': doctor.imageFileName || 'N/A',
      'Status': doctor.status || 'Active',
      'Created Date': doctor.createdAt ? new Date(doctor.createdAt).toLocaleDateString() : 'N/A',
      'Last Updated': doctor.updatedAt ? new Date(doctor.updatedAt).toLocaleDateString() : 'N/A',
      'ID': doctor.id || 'N/A'
    }))

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.json_to_sheet(exportData)

    // Set column widths
    const columnWidths = [
      { wch: 20 }, // Doctor Name
      { wch: 18 }, // Specialization
      { wch: 15 }, // License Number
      { wch: 12 }, // Experience
      { wch: 25 }, // Education
      { wch: 15 }, // Phone
      { wch: 25 }, // Email
      { wch: 30 }, // Address
      { wch: 15 }, // Department
      { wch: 20 }, // Qualification
      { wch: 15 }, // Consultation Fee
      { wch: 20 }, // Availability
      { wch: 15 }, // Languages
      { wch: 40 }, // Bio
      { wch: 50 }, // Image URL
      { wch: 20 }, // Image File Name
      { wch: 10 }, // Status
      { wch: 12 }, // Created Date
      { wch: 12 }, // Last Updated
      { wch: 15 }  // ID
    ]
    worksheet['!cols'] = columnWidths

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Doctors')

    // Generate filename with current date
    const currentDate = new Date().toISOString().split('T')[0]
    const filename = `doctors_export_${currentDate}.xlsx`

    // Export file
    XLSX.writeFile(workbook, filename)

    // Show success message
    showNotification('Doctors data exported successfully!', 'success')
  } catch (error) {
    showNotification('Failed to export data. Please try again.', 'error')
  }
}

// Show notification
const showNotification = (message, type = 'info') => {
  // Create notification element
  const notification = document.createElement('div')
  notification.className = `notification notification-${type}`
  notification.textContent = message
  
  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 6px;
    color: white;
    font-weight: 500;
    z-index: 1000;
    animation: slideIn 0.3s ease-out;
  `
  
  // Set background color based on type
  if (type === 'success') {
    notification.style.backgroundColor = '#10b981'
  } else if (type === 'error') {
    notification.style.backgroundColor = '#ef4444'
  } else {
    notification.style.backgroundColor = '#3b82f6'
  }
  
  // Add to DOM
  document.body.appendChild(notification)
  
  // Remove after 3 seconds
  setTimeout(() => {
    if (document.body.contains(notification)) {
      document.body.removeChild(notification)
    }
  }, 3000)
}

// Load doctors on component mount
onMounted(() => {
  loadDoctors()
})
</script>

<style scoped>
.doctors-page {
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

.btn-export {
  background: #10b981;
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

.btn-export:hover {
  background: #059669;
  transform: translateY(-2px);
}

.doctors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.doctor-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.doctor-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}


.doctor-content {
  padding: 1.5rem;
}

.doctor-content h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.specialization-badge {
  margin: 0.5rem 0;
  display: inline-block;
}

.specialization-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.375rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  display: inline-block;
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
  transition: all 0.2s ease;
}

.specialization-text:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.4);
}

.doctor-license {
  margin: 0 0 0.5rem 0;
  color: #6b7280;
  font-size: 0.875rem;
}

.doctor-details {
  margin: 0.5rem 0;
  padding: 0.5rem 0;
  border-top: 1px solid #f3f4f6;
  border-bottom: 1px solid #f3f4f6;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0.25rem 0;
  font-size: 0.8rem;
}

.detail-label {
  color: #6b7280;
  font-weight: 500;
  flex: 1;
}

.detail-value {
  color: #374151;
  font-weight: 600;
  text-align: right;
  flex: 1;
}


.doctor-actions {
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

/* Header Actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-container {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input {
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  width: 250px;
  transition: border-color 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  color: #9ca3af;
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

.loading-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
  margin-right: 8px;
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

/* Doctor Card Enhancements */
.doctor-card {
  position: relative;
  overflow: hidden;
}

.doctor-image {
  position: relative;
  overflow: hidden;
  height: 200px;
}

.doctor-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease, opacity 0.3s ease;
  background: #f3f4f6;
  border-radius: 8px 8px 0 0;
}

.doctor-card:hover .doctor-image img {
  transform: scale(1.05);
}

.doctor-overlay {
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

.doctor-card:hover .doctor-overlay {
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

.doctor-meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1rem;
  font-size: 0.75rem;
  color: #6b7280;
}

.doctor-filename {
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
  .doctors-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .modal-actions {
    flex-direction: column;
  }
  
  .header-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  
  .search-input {
    width: 100%;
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
