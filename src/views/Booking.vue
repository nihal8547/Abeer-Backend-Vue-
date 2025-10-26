<template>
  <div class="booking-page">
    <div class="page-header">
      <div class="header-title">
        <h1>Appointment Management</h1>
        <div class="connection-status" :class="{ 'connected': !loading && !error, 'disconnected': error }">
          <div class="status-dot"></div>
          <span>{{ error ? 'Disconnected' : 'Live Updates' }}</span>
        </div>
      </div>
      <div class="header-actions">
        <button @click="refreshAppointments" class="btn-secondary">
          <RefreshCw size="20" />
          Refresh
        </button>
        <button @click="markAllAsRead" class="btn-primary">
          <CheckCircle size="20" />
          Mark All as Read
        </button>
        <button @click="exportToExcel" class="btn-success">
          <Download size="20" />
          Export to Excel
        </button>
        <button @click="clearAllAppointments" class="btn-danger">
          <Trash2 size="20" />
          Clear All
        </button>
      </div>
    </div>

    <div class="booking-stats">
      <div class="stat-card">
        <div class="stat-icon">
          <Calendar size="24" />
        </div>
        <div class="stat-content">
          <h3>Total Appointments</h3>
          <p class="stat-number">{{ totalAppointments }}</p>
        </div>
      </div>
      
      
      <div class="stat-card">
        <div class="stat-icon">
          <CheckCircle size="24" />
        </div>
        <div class="stat-content">
          <h3>Completed</h3>
          <p class="stat-number">{{ completedAppointments }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <MailOpen size="24" />
        </div>
        <div class="stat-content">
          <h3>Unread</h3>
          <p class="stat-number">{{ unreadAppointments }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <Building size="24" />
        </div>
        <div class="stat-content">
          <h3>Al Waab St</h3>
          <p class="stat-number">{{ alWaabAppointments }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <Building size="24" />
        </div>
        <div class="stat-content">
          <h3>Umm Al Dawn St</h3>
          <p class="stat-number">{{ ummAlDawnAppointments }}</p>
        </div>
      </div>
    </div>

    <div class="booking-content">
      <div class="appointments-section">
        <div class="section-header">
          <h2>Recent Appointments</h2>
          <div class="filter-options">
            <div class="search-box">
              <Search size="16" />
              <input 
                v-model="searchQuery" 
                @input="searchAppointments" 
                type="text" 
                placeholder="Search appointments..." 
                class="search-input"
              />
            </div>
            <select v-model="statusFilter" @change="filterAppointments">
              <option value="all">All Appointments</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        </div>
        
        <div class="appointments-table-container">
          <!-- Loading State -->
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading appointments...</p>
        </div>
          
          <!-- Empty State -->
          <div v-else-if="filteredAppointments.length === 0" class="empty-state">
            <div class="empty-icon">📅</div>
            <h3>No appointments found</h3>
            <p>{{ allAppointments.length === 0 ? 'No appointments scheduled yet.' : 'No appointments match your search or filter.' }}</p>
      </div>

          <!-- Appointments Table -->
          <div v-else class="table-wrapper">
            <table class="appointments-table">
          <thead>
            <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Treatment</th>
                  <th>Date</th>
                  <th>Clinic</th>
                  <th>Remark</th>
                  <th>Actions</th>
            </tr>
          </thead>
          <tbody>
                <tr v-for="appointment in paginatedAppointments" :key="appointment.id">
                  <td class="name-cell">
                <div class="patient-info">
                      <strong>{{ appointment.name }}</strong>
                </div>
              </td>
                  <td class="email-cell">
                    <span class="email-text">{{ appointment.email }}</span>
                  </td>
                  <td class="phone-cell">
                    <span class="phone-text">{{ appointment.phone }}</span>
                  </td>
                  <td class="treatment-cell">
                    <span class="treatment-text">{{ appointment.treatment }}</span>
                  </td>
                  <td class="date-cell">
                    <span class="date-text">{{ formatDate(appointment.appointmentDate) }}</span>
                  </td>
                  <td class="clinic-cell">
                    <span class="clinic-text">{{ appointment.clinic }}</span>
              </td>
                  <td class="remark-cell">
                    <div class="remark-content">
                      <span v-if="appointment.remark" class="remark-text" :title="appointment.remark">
                        {{ appointment.remark.length > 50 ? appointment.remark.substring(0, 50) + '...' : appointment.remark }}
                      </span>
                      <span v-else class="no-remark">No remark</span>
                    </div>
              </td>
                  <td class="actions-cell">
                    <div class="action-buttons">
                      <button @click="viewAppointment(appointment)" class="btn-view" title="View Details">
                        <Eye size="14" />
                  </button>
                      <button 
                        @click="markAppointmentAsRead(appointment.id)" 
                        v-if="!appointment.read"
                        class="btn-read" 
                        title="Mark as Read"
                      >
                        <CheckCircle size="14" />
                        <span class="btn-text">Mark as Read</span>
                  </button>
                      <span v-if="appointment.read" class="read-indicator" title="Already Read">
                        <CheckCircle size="14" />
                        <span class="read-text">Read</span>
                  </span>
                      <button @click="deleteAppointment(appointment.id)" class="btn-delete" title="Delete">
                        <Trash2 size="14" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
          
          <!-- Pagination Controls -->
          <div v-if="totalPages > 1" class="pagination-container">
            <div class="pagination-info">
              <span>Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredAppointments.length) }} of {{ filteredAppointments.length }} appointments</span>
    </div>
            <div class="pagination-controls">
              <button 
                @click="prevPage" 
                :disabled="currentPage === 1"
                class="pagination-btn"
              >
                Previous
              </button>
              
              <div class="page-numbers">
                <button 
                  v-for="page in Math.min(5, totalPages)" 
                  :key="page"
                  @click="goToPage(page)"
                  :class="{ 'active': currentPage === page }"
                  class="page-btn"
                >
                  {{ page }}
                </button>
                <span v-if="totalPages > 5" class="page-ellipsis">...</span>
                <button 
                  v-if="totalPages > 5"
                  @click="goToPage(totalPages)"
                  :class="{ 'active': currentPage === totalPages }"
                  class="page-btn"
                >
                  {{ totalPages }}
          </button>
        </div>
        
              <button 
                @click="nextPage" 
                :disabled="currentPage === totalPages"
                class="pagination-btn"
              >
                Next
              </button>
              </div>
              </div>
              </div>
            </div>
          </div>
          
    <!-- Appointment Detail Modal -->
    <div v-if="selectedAppointment" class="modal-overlay" @click="closeAppointmentModal">
      <div class="modal-content appointment-modal" @click.stop>
        <div class="modal-header">
          <h2>Appointment Details</h2>
          <button @click="closeAppointmentModal" class="close-btn">
            <X size="20" />
          </button>
              </div>
        
        <div class="appointment-detail">
          <div class="appointment-detail-header">
            <div class="patient-details">
              <h3>{{ selectedAppointment.name }}</h3>
              <p>{{ selectedAppointment.email }}</p>
              <p>{{ selectedAppointment.phone || 'No phone provided' }}</p>
            </div>
            <div class="appointment-detail-meta">
              <span class="appointment-detail-date">{{ formatDate(selectedAppointment.appointmentDate) }}</span>
              <span class="read-status-badge" :class="selectedAppointment.read ? 'read' : 'unread'">
                {{ selectedAppointment.read ? 'Read' : 'Unread' }}
              </span>
            </div>
          </div>
          
          <div class="appointment-detail-content">
            <div class="detail-item">
              <strong>Treatment:</strong> {{ selectedAppointment.treatment }}
            </div>
            <div class="detail-item">
              <strong>Clinic:</strong> {{ selectedAppointment.clinic }}
            </div>
            <div class="detail-item remark-section">
              <strong>Remark:</strong>
              <div class="remark-display">
                <textarea 
                  v-if="editingRemark"
                  v-model="editingRemarkText"
                  class="remark-edit"
                  placeholder="Enter remark..."
                  rows="3"
                ></textarea>
                <div v-else class="remark-content">
                  <span v-if="selectedAppointment.remark" class="remark-text">
                    {{ selectedAppointment.remark }}
                  </span>
                  <span v-else class="no-remark">No remark added</span>
                </div>
                <div class="remark-actions">
                  <button 
                    v-if="!editingRemark" 
                    @click="startEditingRemark" 
                    class="btn-edit-remark"
                    title="Edit Remark"
                  >
                    <Edit size="14" />
                  </button>
                  <div v-else class="edit-actions">
                    <button @click="saveRemark" class="btn-save" :disabled="savingRemark">
                      <CheckCircle size="14" />
                      {{ savingRemark ? 'Saving...' : 'Save' }}
                    </button>
                    <button @click="cancelEditingRemark" class="btn-cancel">
                      <X size="14" />
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="appointment-detail-actions">
            <button 
              @click="markAppointmentAsRead(selectedAppointment.id)" 
              v-if="!selectedAppointment.read"
              class="btn-read-modal"
            >
              <CheckCircle size="16" />
              Mark as Read
            </button>
            <button @click="deleteAppointment(selectedAppointment.id)" class="btn-delete">
              <Trash2 size="16" />
              Delete
            </button>
          </div>
        </div>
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
          <h3>Are you sure you want to delete this appointment?</h3>
          <p>This action cannot be undone. The appointment will be permanently removed.</p>
        </div>
        
        <div class="modal-actions">
          <button @click="closeDeleteModal" class="btn-secondary">
            Cancel
          </button>
          <button @click="confirmDeleteAppointment" class="btn-delete">
            <Trash2 size="16" />
            Delete Appointment
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { 
  Calendar, 
  CheckCircle, 
  RefreshCw, 
  Eye, 
  Trash2, 
  X,
  Search,
  Building,
  Edit,
  MailOpen,
  Download
} from 'lucide-vue-next'
import { db } from '../firebase/config'
import { collection, getDocs, doc, updateDoc, deleteDoc, writeBatch, onSnapshot, query, orderBy } from 'firebase/firestore'
import * as XLSX from 'xlsx'

const statusFilter = ref('all')
const selectedAppointment = ref(null)
const showDeleteModal = ref(false)
const appointmentToDelete = ref(null)
const searchQuery = ref('')
const loading = ref(false)
const error = ref(null)

// Remark editing
const editingRemark = ref(false)
const editingRemarkText = ref('')
const savingRemark = ref(false)

const appointments = ref([])
const allAppointments = ref([])
const filteredAppointments = ref([])
const unsubscribe = ref(null)

// Pagination
const currentPage = ref(1)
const itemsPerPage = ref(20)
const totalPages = ref(1)
const paginatedAppointments = ref([])

// Setup real-time listener for appointments
const setupRealtimeListener = () => {
  try {
    loading.value = true
    error.value = null
    
    // Create a query to get all appointments ordered by appointmentDate
    const q = query(
      collection(db, "appointments"),
      orderBy("appointmentDate", "desc")
    )
    
    // Set up real-time listener
    unsubscribe.value = onSnapshot(q, (querySnapshot) => {
      const data = []
      
      querySnapshot.forEach((docSnapshot) => {
        const appointment = docSnapshot.data()
        const appointmentId = docSnapshot.id
        
        // Map the data to match the structure
        data.push({
          id: appointmentId,
          name: appointment.name || appointment.patientName || 'Unknown',
          email: appointment.email || appointment.patientEmail || 'No email',
          phone: appointment.phone || appointment.patientPhone || 'No phone',
          treatment: appointment.treatment || appointment.serviceType || 'No treatment',
          appointmentDate: appointment.appointmentDate || appointment.date || new Date(),
          clinic: appointment.clinic || 'No clinic',
          status: appointment.status || 'pending',
          remark: appointment.remark || appointment.notes || '',
          read: appointment.read || false
        })
      })
      
      // Update all data arrays
      allAppointments.value = data
      appointments.value = data
      
      // Apply current filters
      applyCurrentFilters()
      updatePagination()
      
      loading.value = false
      error.value = null
    }, (err) => {
      console.error('Error in real-time listener:', err)
      error.value = err.message || 'Failed to load appointments'
      
      // Use fallback data on error
      appointments.value = getFallbackAppointments()
      allAppointments.value = appointments.value
      filteredAppointments.value = appointments.value
      updatePagination()
      loading.value = false
    })
  } catch (err) {
    console.error('Error setting up real-time listener:', err)
    error.value = err.message || 'Failed to setup real-time updates'
    
    // Use fallback data on error
    appointments.value = getFallbackAppointments()
    allAppointments.value = appointments.value
    filteredAppointments.value = appointments.value
    updatePagination()
    loading.value = false
  }
}

// Apply current filters to the data
const applyCurrentFilters = () => {
  let filtered = [...allAppointments.value]
  
  // Apply search filter
  if (searchQuery.value.trim()) {
    const searchTerm = searchQuery.value.toLowerCase()
    filtered = filtered.filter(appointment => 
      appointment.name?.toLowerCase().includes(searchTerm) ||
      appointment.email?.toLowerCase().includes(searchTerm) ||
      appointment.phone?.toLowerCase().includes(searchTerm) ||
      appointment.treatment?.toLowerCase().includes(searchTerm) ||
      appointment.clinic?.toLowerCase().includes(searchTerm) ||
      appointment.remark?.toLowerCase().includes(searchTerm)
    )
  }
  
  // Apply status filter
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(appointment => appointment.status === statusFilter.value)
  }
  
  filteredAppointments.value = filtered
}

// Legacy loadAppointments function for compatibility
const loadAppointments = async () => {
  setupRealtimeListener()
}

// Fallback appointments data
const getFallbackAppointments = () => {
  return [
    {
      id: 'fallback-1',
      name: 'John Smith',
      email: 'john.smith@email.com',
      phone: '+1 (555) 123-4567',
      treatment: 'Dental Cleaning',
      appointmentDate: new Date('2024-01-20T10:30:00'),
      clinic: 'Main Clinic',
    status: 'pending',
      remark: 'Regular checkup'
    },
    {
      id: 'fallback-2',
      name: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      phone: '+1 (555) 234-5678',
      treatment: 'Root Canal',
      appointmentDate: new Date('2024-01-19T14:00:00'),
      clinic: 'Downtown Branch',
      status: 'completed',
      remark: 'Completed successfully'
    },
    {
      id: 'fallback-3',
      name: 'Mike Wilson',
      email: 'mike.wilson@email.com',
      phone: '+1 (555) 345-6789',
      treatment: 'Emergency Consultation',
      appointmentDate: new Date('2024-01-18T09:15:00'),
      clinic: 'Main Clinic',
    status: 'completed',
      remark: 'Emergency case resolved'
    }
  ]
}

const totalAppointments = computed(() => allAppointments.value.length)
const completedAppointments = computed(() => allAppointments.value.filter(apt => apt.status === 'Completed' || apt.status === 'completed').length)
const unreadAppointments = computed(() => allAppointments.value.filter(apt => !apt.read).length)
const alWaabAppointments = computed(() => allAppointments.value.filter(apt => apt.clinic === 'Al Waab St').length)
const ummAlDawnAppointments = computed(() => allAppointments.value.filter(apt => apt.clinic === 'Umm Al Dawn St').length)

// Pagination functions
const updatePagination = () => {
  totalPages.value = Math.ceil(filteredAppointments.value.length / itemsPerPage.value)
  if (currentPage.value > totalPages.value) {
    currentPage.value = 1
  }
  updatePaginatedAppointments()
}

const updatePaginatedAppointments = () => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value
  const endIndex = startIndex + itemsPerPage.value
  paginatedAppointments.value = filteredAppointments.value.slice(startIndex, endIndex)
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    updatePaginatedAppointments()
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    updatePaginatedAppointments()
  }
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    updatePaginatedAppointments()
  }
}

// Search appointments
const searchAppointments = () => {
  applyCurrentFilters()
  updatePagination()
}

// Apply status filter
const applyStatusFilter = () => {
  if (statusFilter.value === 'all') {
    // Keep current filtered results
    return
  } else if (statusFilter.value === 'pending') {
    filteredAppointments.value = filteredAppointments.value.filter(apt => apt.status === 'pending')
  } else if (statusFilter.value === 'completed') {
    filteredAppointments.value = filteredAppointments.value.filter(apt => apt.status === 'Completed' || apt.status === 'completed')
  }
  updatePagination()
}

// Filter appointments by status
const filterAppointments = () => {
  applyCurrentFilters()
  updatePagination()
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  
  const date = dateString.toDate ? dateString.toDate() : new Date(dateString)
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}


// Mark appointment as read
const markAppointmentAsRead = async (appointmentId) => {
  try {
    // Update Firebase
    await updateDoc(doc(db, "appointments", appointmentId), {
      read: true,
      lastUpdated: new Date()
    })
    
    // Update local state immediately for better UX
    const appointmentIndex = allAppointments.value.findIndex(apt => apt.id === appointmentId)
    if (appointmentIndex !== -1) {
      allAppointments.value[appointmentIndex].read = true
    }
    
    // Update filtered appointments if it exists there
    const filteredIndex = filteredAppointments.value.findIndex(apt => apt.id === appointmentId)
    if (filteredIndex !== -1) {
      filteredAppointments.value[filteredIndex].read = true
    }
    
    // Update selected appointment if it's the same one
    if (selectedAppointment.value && selectedAppointment.value.id === appointmentId) {
      selectedAppointment.value.read = true
    }
    
    showNotification('Appointment marked as read!', 'success')
  } catch (error) {
    console.error('Error marking appointment as read:', error)
    showNotification('Failed to mark as read. Please try again.', 'error')
  }
}

// Mark all appointments as read
const markAllAsRead = async () => {
  try {
    const unreadAppointments = allAppointments.value.filter(apt => !apt.read && !apt.id.startsWith('fallback-'))
    
    if (unreadAppointments.length === 0) {
      showNotification('No unread appointments to mark!', 'info')
      return
    }
    
    // Update all unread appointments in Firebase
    const promises = unreadAppointments.map(apt => 
      updateDoc(doc(db, "appointments", apt.id), {
        read: true,
        lastUpdated: new Date()
      })
    )
    
    await Promise.all(promises)
    
    // Update local state for all appointments
    allAppointments.value.forEach(appointment => {
      if (!appointment.read && !appointment.id.startsWith('fallback-')) {
        appointment.read = true
      }
    })
    
    // Update filtered appointments
    filteredAppointments.value.forEach(appointment => {
      if (!appointment.read && !appointment.id.startsWith('fallback-')) {
        appointment.read = true
      }
    })
    
    // Update selected appointment if it exists
    if (selectedAppointment.value && !selectedAppointment.value.read) {
      selectedAppointment.value.read = true
    }
    
    showNotification(`All ${unreadAppointments.length} appointments marked as read!`, 'success')
  } catch (error) {
    console.error('Error marking all as read:', error)
    showNotification('Failed to mark all as read. Please try again.', 'error')
  }
}

// Update appointment remark
const updateAppointmentRemark = async (appointmentId, newRemark) => {
  try {
    await updateDoc(doc(db, "appointments", appointmentId), {
      remark: newRemark || null,
      lastUpdated: new Date()
    })
    console.log(`Remark for appointment ${appointmentId} updated successfully`)
  } catch (error) {
    console.error('Error updating appointment remark:', error)
    showNotification('Failed to update remark. Please try again.', 'error')
  }
}

// Delete appointment
const deleteAppointment = async (id) => {
  showDeleteModal.value = true
  appointmentToDelete.value = { id }
}

const confirmDeleteAppointment = async () => {
  if (appointmentToDelete.value) {
    try {
      if (!appointmentToDelete.value.id.startsWith('fallback-')) {
        await deleteDoc(doc(db, "appointments", appointmentToDelete.value.id))
        showNotification('Appointment deleted successfully!', 'success')
      } else {
        allAppointments.value = allAppointments.value.filter(apt => apt.id !== appointmentToDelete.value.id)
        appointments.value = allAppointments.value
        filteredAppointments.value = allAppointments.value
        updatePagination()
        showNotification('Appointment deleted successfully!', 'success')
      }
      
      if (selectedAppointment.value && selectedAppointment.value.id === appointmentToDelete.value.id) {
        selectedAppointment.value = null
      }
      
      closeDeleteModal()
    } catch (error) {
      showNotification('Failed to delete appointment. Please try again.', 'error')
    }
  }
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  appointmentToDelete.value = null
}

// Clear all appointments
const clearAllAppointments = async () => {
  if (!confirm('Are you sure you want to delete all appointments?')) {
    return
  }

  try {
    const batch = writeBatch(db)
    const querySnapshot = await getDocs(collection(db, "appointments"))
    
    querySnapshot.forEach((docSnapshot) => {
      batch.delete(docSnapshot.ref)
    })

    await batch.commit()
    showNotification('All appointments deleted successfully!', 'success')
    await loadAppointments()
  } catch (error) {
    showNotification('Failed to clear appointments. Please try again.', 'error')
  }
}

// Export appointments to Excel
const exportToExcel = () => {
  try {
    if (filteredAppointments.value.length === 0) {
      showNotification('No appointments to export!', 'info')
      return
    }

    // Format data for Excel
    const data = filteredAppointments.value.map(appointment => ({
      'Name': appointment.name || 'N/A',
      'Email': appointment.email || 'N/A',
      'Phone': appointment.phone || 'N/A',
      'Treatment': appointment.treatment || 'N/A',
      'Appointment Date': formatDate(appointment.appointmentDate),
      'Appointment Time': formatTime(appointment.appointmentDate),
      'Clinic': appointment.clinic || 'N/A',
      'Remark': appointment.remark || '',
      'Status': appointment.status || 'N/A',
      'Read Status': appointment.read ? 'Read' : 'Unread',
      'Created At': appointment.createdAt ? formatDate(appointment.createdAt) : 'N/A'
    }))

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(data)

    // Set column widths
    const colWidths = [
      {wch: 20}, // Name
      {wch: 25}, // Email
      {wch: 15}, // Phone
      {wch: 25}, // Treatment
      {wch: 15}, // Appointment Date
      {wch: 15}, // Appointment Time
      {wch: 15}, // Clinic
      {wch: 30}, // Remark
      {wch: 12}, // Status
      {wch: 12}, // Read Status
      {wch: 15}  // Created At
    ]
    ws['!cols'] = colWidths

    // Create workbook and add worksheet
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Appointments")

    // Generate Excel file with current date in filename
    const date = new Date().toISOString().split('T')[0]
    const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-')
    XLSX.writeFile(wb, `appointments_${date}_${time}.xlsx`)
    
    showNotification(`Exported ${filteredAppointments.value.length} appointments successfully!`, 'success')
  } catch (error) {
    console.error('Error exporting to Excel:', error)
    showNotification('Failed to export appointments. Please try again.', 'error')
  }
}

// Show notification
const showNotification = (message, type = 'info') => {
  const toast = document.createElement('div')
  toast.className = 'success-toast'
  toast.textContent = message
  document.body.appendChild(toast)
  
  setTimeout(() => {
    if (document.body.contains(toast)) {
      document.body.removeChild(toast)
    }
  }, 3000)
}

const viewAppointment = (appointment) => {
  selectedAppointment.value = appointment
  editingRemark.value = false
  editingRemarkText.value = ''
}

// Remark editing functions
const startEditingRemark = () => {
  editingRemark.value = true
  editingRemarkText.value = selectedAppointment.value.remark || ''
}

const cancelEditingRemark = () => {
  editingRemark.value = false
  editingRemarkText.value = ''
}

const saveRemark = async () => {
  if (!selectedAppointment.value) return
  
  try {
    savingRemark.value = true
    
    if (!selectedAppointment.value.id.startsWith('fallback-')) {
      await updateAppointmentRemark(selectedAppointment.value.id, editingRemarkText.value)
    } else {
      selectedAppointment.value.remark = editingRemarkText.value
    }
    
    // Update the appointment in the local array
    const appointmentIndex = allAppointments.value.findIndex(apt => apt.id === selectedAppointment.value.id)
    if (appointmentIndex !== -1) {
      allAppointments.value[appointmentIndex].remark = editingRemarkText.value
    }
    
    editingRemark.value = false
    editingRemarkText.value = ''
    showNotification('Remark updated successfully!', 'success')
  } catch (error) {
    console.error('Error saving remark:', error)
    showNotification('Failed to save remark. Please try again.', 'error')
  } finally {
    savingRemark.value = false
  }
}

const refreshAppointments = async () => {
  try {
    // Cleanup existing listener
    if (unsubscribe.value) {
      unsubscribe.value()
    }
    
    // Setup new listener
    setupRealtimeListener()
    showNotification('Appointments refreshed!', 'success')
  } catch (error) {
    console.error('Error refreshing appointments:', error)
    showNotification('Failed to refresh appointments. Please try again.', 'error')
  }
}

const closeAppointmentModal = () => {
  selectedAppointment.value = null
}

// Load appointments on component mount
onMounted(() => {
  setupRealtimeListener()
})

// Cleanup real-time listener on component unmount
onUnmounted(() => {
  if (unsubscribe.value) {
    unsubscribe.value()
    unsubscribe.value = null
  }
})
</script>

<style scoped>
.booking-page {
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

.header-title {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
  animation: pulse 2s infinite;
}

.connection-status.connected .status-dot {
  background: #10b981;
  animation: pulse 2s infinite;
}

.connection-status.disconnected .status-dot {
  background: #ef4444;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.btn-primary, .btn-secondary, .btn-success, .btn-danger {
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  position: relative;
  overflow: hidden;
}

.btn-success::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.btn-success:hover::before {
  left: 100%;
}

.btn-danger {
  background: #fee2e2;
  color: #dc2626;
}

.btn-primary:hover, .btn-secondary:hover, .btn-success:hover, .btn-danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.booking-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.stat-icon {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-content h3 {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.stat-number {
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
}

.booking-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.section-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.filter-options {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  background: #f9fafb;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  min-width: 250px;
}

.search-box svg {
  color: #6b7280;
  margin-right: 0.5rem;
}

.search-input {
  border: none;
  background: transparent;
  outline: none;
  flex: 1;
  color: #374151;
}

.search-input::placeholder {
  color: #9ca3af;
}

.filter-options select {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  color: #374151;
}

/* Table Styles */
.appointments-table-container {
  overflow-x: auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
}

.table-wrapper {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.appointments-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  background: white;
}

.appointments-table thead {
  background: white;
  border-bottom: 2px solid #d1d5db;
}

.appointments-table th {
  padding: 1rem 0.75rem;
  text-align: left;
  font-weight: 600;
  color: #374151;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-right: 1px solid #e5e7eb;
  background: white;
}

.appointments-table th:last-child {
  border-right: none;
}

.appointments-table td {
  padding: 1rem 0.75rem;
  border-bottom: 1px solid #e5e7eb;
  border-right: 1px solid #f3f4f6;
  vertical-align: top;
  background: white;
}

.appointments-table td:last-child {
  border-right: none;
}

.appointments-table tbody tr {
  border-bottom: 1px solid #e5e7eb;
}

.appointments-table tbody tr:hover {
  background: white;
}

.appointments-table tbody tr:hover td {
  background: white;
}

/* Table Cell Styles */
.name-cell {
  min-width: 120px;
  font-weight: 500;
}

.patient-info strong {
  color: #1f2937;
  font-weight: 600;
  font-size: 0.9rem;
}

.email-cell {
  min-width: 150px;
}

.email-text {
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 500;
}

.phone-cell {
  min-width: 120px;
}

.phone-text {
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 500;
}

.treatment-cell {
  min-width: 150px;
}

.treatment-text {
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 500;
}

.date-cell {
  min-width: 100px;
}

.date-text {
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 500;
}

.clinic-cell {
  min-width: 100px;
}

.clinic-text {
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 500;
}

.status-cell {
  min-width: 80px;
}

.status-badge {
  display: inline-block;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  border: 1px solid transparent;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
  border-color: #f59e0b;
}

.status-badge.completed, .status-badge.Completed {
  background: #d1fae5;
  color: #065f46;
  border-color: #10b981;
}

.status-badge.confirmed {
  background: #dbeafe;
  color: #1e40af;
  border-color: #3b82f6;
}

.status-badge.cancelled {
  background: #fee2e2;
  color: #dc2626;
  border-color: #ef4444;
}

.actions-cell {
  min-width: 120px;
}

.action-buttons {
  display: flex;
  gap: 0.25rem;
  flex-wrap: wrap;
}

.action-buttons button {
  padding: 0.375rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  min-width: 32px;
  height: 32px;
}

.btn-view {
  background: #dbeafe;
  color: #1e40af;
}

.btn-view:hover {
  background: #bfdbfe;
  transform: translateY(-1px);
}

.btn-complete {
  background: #d1fae5;
  color: #065f46;
}

.btn-complete:hover {
  background: #a7f3d0;
  transform: translateY(-1px);
}

.btn-confirm {
  background: #dbeafe;
  color: #1e40af;
}

.btn-confirm:hover {
  background: #bfdbfe;
  transform: translateY(-1px);
}

.btn-cancel {
  background: #fee2e2;
  color: #dc2626;
}

.btn-cancel:hover {
  background: #fecaca;
  transform: translateY(-1px);
}

.btn-delete {
  background: #fee2e2;
  color: #dc2626;
}

.btn-delete:hover {
  background: #fecaca;
  transform: translateY(-1px);
}

/* Loading and Empty States */
.loading-state, .empty-state {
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

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  margin: 0 0 0.5rem 0;
  color: #1f2937;
}

.empty-state p {
  margin: 0;
  color: #6b7280;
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
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.appointment-modal {
  max-width: 800px;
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

.appointment-detail {
  padding: 1.5rem;
}

.appointment-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.patient-details h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.patient-details p {
  margin: 0 0 0.25rem 0;
  color: #6b7280;
}

.appointment-detail-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}

.appointment-detail-date {
  font-size: 0.875rem;
  color: #6b7280;
}

.appointment-detail-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.appointment-detail-content {
  margin-bottom: 1.5rem;
}

.detail-item {
  margin-bottom: 0.75rem;
  color: #374151;
}

.detail-item strong {
  color: #1f2937;
  margin-right: 0.5rem;
}

/* Remark styles */
.remark-section {
  margin-top: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.remark-display {
  margin-top: 0.5rem;
}

.remark-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.remark-text {
  flex: 1;
  color: #374151;
  line-height: 1.5;
  word-wrap: break-word;
}

.no-remark {
  color: #9ca3af;
  font-style: italic;
}

.remark-edit {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
}

.remark-edit:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.remark-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-edit-remark {
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  color: #374151;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  transition: all 0.2s;
}

.btn-edit-remark:hover {
  background: #e5e7eb;
  border-color: #9ca3af;
}

.edit-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-save, .btn-cancel {
  padding: 0.5rem 0.75rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-save {
  background: #10b981;
  color: white;
}

.btn-save:hover:not(:disabled) {
  background: #059669;
}

.btn-save:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-cancel {
  background: #ef4444;
  color: white;
}

.btn-cancel:hover {
  background: #dc2626;
}

/* Read status styles */
.read-status {
  color: #10b981;
  font-weight: 600;
}

.unread-status {
  color: #f59e0b;
  font-weight: 600;
}

.read-status-badge {
  font-size: 0.875rem;
  font-weight: 600;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.read-status-badge.read {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.read-status-badge.unread {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
}

/* Table remark styles */
.remark-cell {
  max-width: 200px;
  word-wrap: break-word;
}

.remark-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.remark-text {
  color: #374151;
  font-size: 0.875rem;
  line-height: 1.4;
}

.no-remark {
  color: #9ca3af;
  font-style: italic;
  font-size: 0.875rem;
}

/* Status display styles */
.status-display {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  align-items: flex-start;
}

.read-badge {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.read-badge.read {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.read-badge.unread {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
}

/* Action button styles */
.btn-read {
  border: none;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  transition: all 0.2s;
  min-width: 100px;
  justify-content: center;
}

.btn-read.unread {
  background: #3b82f6;
  color: white;
  border: 1px solid #3b82f6;
}

.btn-read.unread:hover {
  background: #2563eb;
  border-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(59, 130, 246, 0.3);
}

.btn-read.read {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
  cursor: default;
}

.btn-read.read:hover {
  background: #dcfce7;
  color: #166534;
  transform: none;
  box-shadow: none;
}

.btn-read:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.btn-text {
  font-size: 0.75rem;
  font-weight: 500;
}

.read-indicator {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  min-width: 100px;
  justify-content: center;
  cursor: default;
}

.read-text {
  font-size: 0.75rem;
  font-weight: 500;
}

.appointment-detail-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.btn-delete, .btn-read-modal {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-read-modal {
  background: #3b82f6;
  color: white;
  border: 1px solid #3b82f6;
}

.btn-read-modal:hover {
  background: #2563eb;
  border-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(59, 130, 246, 0.3);
}

.btn-complete {
  background: #d1fae5;
  color: #065f46;
}

.btn-delete {
  background: #fee2e2;
  color: #dc2626;
}

.btn-complete:hover, .btn-delete:hover {
  transform: translateY(-1px);
}

/* Pagination Styles */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
  background: white;
}

.pagination-info {
  color: #6b7280;
  font-size: 0.875rem;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.pagination-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.page-btn {
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
  min-width: 40px;
}

.page-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.page-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.page-ellipsis {
  padding: 0.5rem;
  color: #6b7280;
  font-size: 0.875rem;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .appointments-table {
    font-size: 0.8rem;
  }
  
  .appointments-table th,
  .appointments-table td {
    padding: 0.75rem 0.5rem;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .action-buttons button {
    min-width: 28px;
    height: 28px;
  }
}

@media (max-width: 768px) {
  .booking-stats {
    grid-template-columns: 1fr;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .filter-options {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .search-box {
    min-width: 200px;
  }
  
  .appointments-table-container {
    overflow-x: scroll;
  }
  
  .appointments-table {
    min-width: 800px;
    font-size: 0.75rem;
  }
  
  .appointments-table th,
  .appointments-table td {
    padding: 0.5rem 0.25rem;
  }
  
  .action-buttons {
    flex-direction: row;
    flex-wrap: wrap;
  }
  
  .action-buttons button {
    min-width: 24px;
    height: 24px;
    padding: 0.25rem;
  }
  
  .appointment-detail-actions {
    flex-direction: column;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 1rem;
  }
  
  .pagination-controls {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .page-numbers {
    order: 2;
    width: 100%;
    justify-content: center;
  }
  
  .pagination-btn {
    order: 1;
  }
}

@media (max-width: 480px) {
  .appointments-table {
    min-width: 600px;
  }
  
  .appointments-table th,
  .appointments-table td {
    padding: 0.375rem 0.125rem;
  }
  
  .action-buttons button {
    min-width: 20px;
    height: 20px;
    padding: 0.125rem;
  }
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

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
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
</style>