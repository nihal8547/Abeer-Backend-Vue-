<template>
  <div class="booking-page">
    <div class="page-header">
      <h1>Appointment Management</h1>
      <div class="header-actions">
        <button @click="refreshAppointments" class="btn-secondary">
          <RefreshCw size="20" />
          Refresh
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
          <Clock size="24" />
        </div>
        <div class="stat-content">
          <h3>Pending</h3>
          <p class="stat-number">{{ pendingAppointments }}</p>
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
              <th>Status</th>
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
                  <td class="status-cell">
                    <span class="status-badge" :class="appointment.status">{{ appointment.status }}</span>
              </td>
                  <td class="actions-cell">
                    <div class="action-buttons">
                      <button @click="viewAppointment(appointment)" class="btn-view" title="View Details">
                        <Eye size="14" />
                  </button>
                      <button @click="markAppointment(appointment)" v-if="appointment.status !== 'Completed'" class="btn-complete" title="Mark Complete">
                        <CheckCircle size="14" />
                  </button>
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
              <span class="appointment-detail-status" :class="selectedAppointment.status">{{ selectedAppointment.status }}</span>
            </div>
          </div>
          
          <div class="appointment-detail-content">
            <div class="detail-item">
              <strong>Treatment:</strong> {{ selectedAppointment.treatment }}
            </div>
            <div class="detail-item">
              <strong>Clinic:</strong> {{ selectedAppointment.clinic }}
            </div>
            <div class="detail-item" v-if="selectedAppointment.remark">
              <strong>Remark:</strong> {{ selectedAppointment.remark }}
            </div>
          </div>
          
          <div class="appointment-detail-actions">
            <button @click="markAppointment(selectedAppointment)" v-if="selectedAppointment.status !== 'Completed'" class="btn-complete">
              <CheckCircle size="16" />
              Mark as Complete
            </button>
            <button @click="deleteAppointment(selectedAppointment.id)" class="btn-delete">
              <Trash2 size="16" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  RefreshCw, 
  Eye, 
  Trash2, 
  X,
  Search
} from 'lucide-vue-next'
import { db } from '../firebase/config'
import { collection, getDocs, doc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore'

const statusFilter = ref('all')
const selectedAppointment = ref(null)
const searchQuery = ref('')
const loading = ref(false)
const error = ref(null)

const appointments = ref([])
const allAppointments = ref([])
const filteredAppointments = ref([])

// Pagination
const currentPage = ref(1)
const itemsPerPage = ref(20)
const totalPages = ref(1)
const paginatedAppointments = ref([])

// Load appointments from Firebase
const loadAppointments = async () => {
  try {
    loading.value = true
    error.value = null
    
    // Get appointments from Firebase
    const querySnapshot = await getDocs(collection(db, "appointments"))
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
        remark: appointment.remark || appointment.notes || ''
      })
    })
    
    // Sort by date, newest first
    data.sort((a, b) => {
      const dateA = a.appointmentDate?.toDate ? a.appointmentDate.toDate() : new Date(a.appointmentDate || 0)
      const dateB = b.appointmentDate?.toDate ? b.appointmentDate.toDate() : new Date(b.appointmentDate || 0)
      return dateB - dateA
    })
    
    
    if (data && data.length > 0) {
      allAppointments.value = data
      appointments.value = data
      filteredAppointments.value = data
      updatePagination()
    } else {
      // If no data from Firebase, use fallback data
      appointments.value = getFallbackAppointments()
      allAppointments.value = appointments.value
      filteredAppointments.value = appointments.value
      updatePagination()
    }
  } catch (err) {
    error.value = err.message || 'Failed to load appointments'
    
    // Use fallback data on error
    appointments.value = getFallbackAppointments()
    allAppointments.value = appointments.value
    filteredAppointments.value = appointments.value
    updatePagination()
    error.value = null // Clear error since we have fallback data
  } finally {
    loading.value = false
  }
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
const pendingAppointments = computed(() => allAppointments.value.filter(apt => apt.status === 'pending').length)
const completedAppointments = computed(() => allAppointments.value.filter(apt => apt.status === 'Completed' || apt.status === 'completed').length)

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
  if (!searchQuery.value.trim()) {
    filteredAppointments.value = [...allAppointments.value]
  } else {
    const searchTerm = searchQuery.value.toLowerCase()
    filteredAppointments.value = allAppointments.value.filter(appointment => 
      appointment.name?.toLowerCase().includes(searchTerm) ||
      appointment.email?.toLowerCase().includes(searchTerm) ||
      appointment.phone?.toLowerCase().includes(searchTerm) ||
      appointment.treatment?.toLowerCase().includes(searchTerm) ||
      appointment.clinic?.toLowerCase().includes(searchTerm)
    )
  }
  applyStatusFilter()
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
  if (!searchQuery.value.trim()) {
    filteredAppointments.value = [...allAppointments.value]
  } else {
    searchAppointments()
    return
  }
  applyStatusFilter()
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

// Mark appointment as completed
const markAppointment = async (appointment) => {
  try {
    if (!appointment.id.startsWith('fallback-')) {
      await updateDoc(doc(db, "appointments", appointment.id), {
        status: 'Completed',
        lastUpdated: new Date()
      })
    } else {
      appointment.status = 'Completed'
    }
    
    showNotification('Appointment marked as completed!', 'success')
    await loadAppointments()
  } catch (error) {
    showNotification('Failed to mark appointment. Please try again.', 'error')
  }
}

// Delete appointment
const deleteAppointment = async (id) => {
  if (confirm('Are you sure you want to delete this appointment?')) {
    try {
      if (!id.startsWith('fallback-')) {
        await deleteDoc(doc(db, "appointments", id))
        showNotification('Appointment deleted successfully!', 'success')
      } else {
        allAppointments.value = allAppointments.value.filter(apt => apt.id !== id)
        appointments.value = allAppointments.value
        filteredAppointments.value = allAppointments.value
        updatePagination()
        showNotification('Appointment deleted successfully!', 'success')
      }
      
      if (selectedAppointment.value && selectedAppointment.value.id === id) {
        selectedAppointment.value = null
      }
    } catch (error) {
      showNotification('Failed to delete appointment. Please try again.', 'error')
    }
  }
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
}

const refreshAppointments = async () => {
  await loadAppointments()
  showNotification('Appointments refreshed!', 'success')
}

const closeAppointmentModal = () => {
  selectedAppointment.value = null
}

// Load appointments on component mount
onMounted(() => {
  loadAppointments()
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

.header-actions {
  display: flex;
  gap: 1rem;
}

.btn-primary, .btn-secondary, .btn-danger {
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

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-danger {
  background: #fee2e2;
  color: #dc2626;
}

.btn-primary:hover, .btn-secondary:hover, .btn-danger:hover {
  transform: translateY(-2px);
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

.appointment-detail-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.btn-complete, .btn-delete {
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
</style>