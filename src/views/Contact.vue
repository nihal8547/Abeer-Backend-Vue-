<template>
  <div class="contact-page">
    <div class="page-header">
      <div class="header-title">
        <h1>Contact Management</h1>
        <div class="connection-status" :class="{ 'connected': !loading && !error, 'disconnected': error }">
          <div class="status-dot"></div>
          <span>{{ error ? 'Disconnected' : 'Live Updates' }}</span>
        </div>
      </div>
      <div class="header-actions">
        <button @click="refreshMessages" class="btn-secondary">
          <RefreshCw size="20" />
          Refresh
        </button>
        <button @click="markAllAsRead" class="btn-primary">
          <CheckCircle size="20" />
          Mark All as Read
        </button>
        <button @click="exportToExcel('all')" class="btn-secondary">
          <Download size="20" />
          Export All
        </button>
        <button @click="exportToExcel('Al Waab St')" class="btn-secondary">
          <Download size="20" />
          Export Al Waab St
        </button>
        <button @click="exportToExcel('Umm Al Dawn St')" class="btn-secondary">
          <Download size="20" />
          Export Umm Al Dawn St
        </button>
      </div>
    </div>

    <div class="contact-stats">
      <div class="stat-card">
        <div class="stat-icon">
          <Mail size="24" />
        </div>
        <div class="stat-content">
          <h3>Total Messages</h3>
          <p class="stat-number">{{ totalMessages }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <MailOpen size="24" />
        </div>
        <div class="stat-content">
          <h3>Unread Messages</h3>
          <p class="stat-number">{{ unreadMessages }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <Clock size="24" />
        </div>
        <div class="stat-content">
          <h3>Pending Replies</h3>
          <p class="stat-number">{{ pendingReplies }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <Building size="24" />
        </div>
        <div class="stat-content">
          <h3>Al Waab St</h3>
          <p class="stat-number">{{ alWaabMessages }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <Building size="24" />
        </div>
        <div class="stat-content">
          <h3>Umm Al Dawn St</h3>
          <p class="stat-number">{{ ummAlDawnMessages }}</p>
        </div>
      </div>
    </div>

    <div class="contact-content">
      <div class="messages-section">
        <div class="section-header">
          <h2>Recent Messages</h2>
          <div class="filter-options">
            <div class="search-box">
              <Search size="16" />
              <input 
                v-model="searchQuery" 
                @input="searchMessages" 
                type="text" 
                placeholder="Search messages..." 
                class="search-input"
              />
            </div>
            <select v-model="statusFilter" @change="filterMessages">
              <option value="all">All Messages</option>
              <option value="new">New</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>
            <select v-model="clinicFilter" @change="filterMessages">
              <option value="all">All Clinics</option>
              <option value="Al Waab St">Al Waab St</option>
              <option value="Umm Al Dawn St">Umm Al Dawn St</option>
            </select>
          </div>
        </div>
        
        <div class="messages-table-container">
          <!-- Loading State -->
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading messages...</p>
          </div>
          
          <!-- Empty State -->
          <div v-else-if="filteredMessages.length === 0" class="empty-state">
            <div class="empty-icon">📭</div>
            <h3>No messages found</h3>
            <p>{{ allMessages.length === 0 ? 'No contact messages yet.' : 'No messages match your search or filter.' }}</p>
          </div>
            
           <!-- Messages Table -->
           <div v-else class="table-wrapper">
             <table class="messages-table">
               <thead>
                 <tr>
                   <th>Name</th>
                   <th>Email</th>
                   <th>Phone</th>
                   <th>Clinic</th>
                   <th>Message</th>
                   <th>Date</th>
                   <th>Status</th>
                   <th>Actions</th>
                 </tr>
               </thead>
               <tbody>
                 <tr v-for="message in paginatedMessages" :key="message.id" :class="{ 'unread': !message.read }">
                  <td class="name-cell">
                    <div class="sender-info">
                      <strong>{{ message.name }}</strong>
                    </div>
                  </td>
                  <td class="email-cell">
                    <span class="email-text">{{ message.email }}</span>
                  </td>
                  <td class="phone-cell">
                    <span class="phone-text">{{ message.phone }}</span>
                  </td>
                  <td class="clinic-cell">
                    <span class="clinic-text">{{ message.clinic }}</span>
                  </td>
                  <td class="message-cell">
                    <div class="message-preview">
                      <strong>{{ message.subject }}</strong>
                      <p class="message-text">{{ message.message }}</p>
                    </div>
                  </td>
                  <td class="date-cell">
                    <span class="date-text">{{ formatDate(message.timestamp) }}</span>
                  </td>
                  <td class="status-cell">
                    <span class="status-badge" :class="message.status">{{ message.status }}</span>
                  </td>
                  <td class="actions-cell">
                    <div class="action-buttons">
                      <button @click="viewMessage(message)" class="btn-view" title="View Details">
                        <Eye size="14" />
                      </button>
                      <button @click="replyToMessage(message)" class="btn-reply" title="Reply">
                        <Reply size="14" />
                      </button>
                      <button @click="addRemark(message)" class="btn-remark" title="Add Remark">
                        <Filter size="14" />
                      </button>
                      <button @click="deleteMessage(message.id)" class="btn-delete" title="Delete">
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
               <span>Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredMessages.length) }} of {{ filteredMessages.length }} messages</span>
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

    <!-- Message Detail Modal -->
    <div v-if="selectedMessage" class="modal-overlay" @click="closeMessageModal">
      <div class="modal-content message-modal" @click.stop>
        <div class="modal-header">
          <h2>Message Details</h2>
          <button @click="closeMessageModal" class="close-btn">
            <X size="20" />
          </button>
        </div>
        
        <div class="message-detail">
          <div class="message-detail-header">
            <div class="sender-details">
              <h3>{{ selectedMessage.name }}</h3>
              <p>{{ selectedMessage.email }}</p>
              <p>{{ selectedMessage.phone || 'No phone provided' }}</p>
            </div>
            <div class="message-detail-meta">
              <span class="message-detail-date">{{ formatDate(selectedMessage.date) }}</span>
              <span class="message-detail-status" :class="selectedMessage.status">{{ selectedMessage.status }}</span>
            </div>
          </div>
          
          <div class="message-detail-content">
            <h4>{{ selectedMessage.subject }}</h4>
            <div class="message-text">
              {{ selectedMessage.message }}
            </div>
          </div>
          
          <div class="message-detail-actions">
            <button @click="markAsRead(selectedMessage)" v-if="!selectedMessage.read" class="btn-mark-read">
              <CheckCircle size="16" />
              Mark as Read
            </button>
            <button @click="replyToMessage(selectedMessage)" class="btn-reply">
              <Reply size="16" />
              Reply
            </button>
            <button @click="deleteMessage(selectedMessage.id)" class="btn-delete">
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
          <h3>Are you sure you want to delete this message?</h3>
          <p>This action cannot be undone. The contact message will be permanently removed.</p>
        </div>
        
        <div class="modal-actions">
          <button @click="closeDeleteModal" class="btn-secondary">
            Cancel
          </button>
          <button @click="confirmDeleteMessage" class="btn-delete">
            <Trash2 size="16" />
            Delete Message
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { 
  Mail, 
  MailOpen, 
  Clock, 
  RefreshCw, 
  CheckCircle, 
  Eye, 
  Reply, 
  Trash2, 
  X,
  Search,
  Filter,
  Building,
  Download
} from 'lucide-vue-next'
import { db } from '../firebase/config'
import { collection, getDocs, doc, updateDoc, deleteDoc, onSnapshot, query, orderBy } from 'firebase/firestore'
import * as XLSX from 'xlsx'

const statusFilter = ref('all')
const clinicFilter = ref('all')
const selectedMessage = ref(null)
const showDeleteModal = ref(false)
const messageToDelete = ref(null)
const searchQuery = ref('')
const loading = ref(false)
const error = ref(null)

const messages = ref([])
const allMessages = ref([])
const filteredMessages = ref([])
const unsubscribe = ref(null)

// Pagination
const currentPage = ref(1)
const itemsPerPage = ref(20)
const totalPages = ref(1)
const paginatedMessages = ref([])

// Setup real-time listener for contact messages
const setupRealtimeListener = () => {
  try {
    loading.value = true
    error.value = null
    
    // Create a query to get all contact messages ordered by timestamp
    const q = query(
      collection(db, "contactMessages"),
      orderBy("timestamp", "desc")
    )
    
    // Set up real-time listener
    unsubscribe.value = onSnapshot(q, (querySnapshot) => {
      const data = []
      
      querySnapshot.forEach((docSnapshot) => {
        const message = docSnapshot.data()
        const messageId = docSnapshot.id
        
        // Map the data to match your existing structure
        data.push({
          id: messageId,
          name: message.name || 'Unknown',
          email: message.email || 'No email',
          phone: message.phone || 'No phone',
          clinic: message.clinic || 'No clinic',
          subject: message.subject || message.message?.substring(0, 50) + '...' || 'No subject',
          message: message.message || message.text || 'No message',
          timestamp: message.timestamp || message.createdAt || new Date(),
          status: message.status || 'new',
          read: message.read || false,
          remark: message.remark || ''
        })
      })
      
      // Update all data arrays
      allMessages.value = data
      messages.value = data
      
      // Apply current filters
      applyCurrentFilters()
      updatePagination()
      
      loading.value = false
      error.value = null
    }, (err) => {
      console.error('Error in real-time listener:', err)
      error.value = err.message || 'Failed to load contact messages'
      
      // Use fallback data on error
      messages.value = getFallbackMessages()
      allMessages.value = messages.value
      filteredMessages.value = messages.value
      updatePagination()
      loading.value = false
    })
  } catch (err) {
    console.error('Error setting up real-time listener:', err)
    error.value = err.message || 'Failed to setup real-time updates'
    
    // Use fallback data on error
    messages.value = getFallbackMessages()
    allMessages.value = messages.value
    filteredMessages.value = messages.value
    updatePagination()
    loading.value = false
  }
}

// Apply current filters to the data
const applyCurrentFilters = () => {
  let filtered = [...allMessages.value]
  
  // Apply search filter
  if (searchQuery.value.trim()) {
    const searchTerm = searchQuery.value.toLowerCase()
    filtered = filtered.filter(message => 
      message.name?.toLowerCase().includes(searchTerm) ||
      message.email?.toLowerCase().includes(searchTerm) ||
      message.phone?.toLowerCase().includes(searchTerm) ||
      message.clinic?.toLowerCase().includes(searchTerm) ||
      message.message?.toLowerCase().includes(searchTerm) ||
      message.subject?.toLowerCase().includes(searchTerm)
    )
  }
  
  // Apply status filter
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(message => message.status === statusFilter.value)
  }
  
  // Apply clinic filter
  if (clinicFilter.value !== 'all') {
    filtered = filtered.filter(message => message.clinic === clinicFilter.value)
  }
  
  filteredMessages.value = filtered
}

// Legacy loadMessages function for compatibility
const loadMessages = async () => {
  setupRealtimeListener()
}

// Fallback contact messages data
const getFallbackMessages = () => {
  return [
    {
      id: 'fallback-1',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1 (555) 123-4567',
      clinic: 'Main Clinic',
    subject: 'Appointment Inquiry',
    message: 'Hello, I would like to schedule an appointment for a general checkup. I am available next week. Please let me know your available slots.',
      timestamp: new Date('2024-01-15T10:30:00'),
      status: 'new',
      read: false,
      remark: ''
    },
    {
      id: 'fallback-2',
    name: 'Sarah Johnson',
    email: 'sarah.j@email.com',
    phone: '+1 (555) 234-5678',
      clinic: 'Downtown Branch',
    subject: 'Insurance Coverage Question',
    message: 'I have a question about my insurance coverage for dental procedures. Can you please provide information about accepted insurance plans?',
      timestamp: new Date('2024-01-14T15:45:00'),
      status: 'pending',
      read: true,
      remark: ''
    },
    {
      id: 'fallback-3',
    name: 'Mike Wilson',
    email: 'mike.wilson@email.com',
      phone: '+1 (555) 345-6789',
      clinic: 'Main Clinic',
    subject: 'Emergency Appointment',
    message: 'I need an emergency dental appointment. I have severe tooth pain and need to be seen as soon as possible.',
      timestamp: new Date('2024-01-14T09:15:00'),
      status: 'resolved',
      read: true,
      remark: 'Patient contacted and emergency appointment scheduled for tomorrow.'
    },
    {
      id: 'fallback-4',
    name: 'Emily Davis',
    email: 'emily.davis@email.com',
      phone: '+1 (555) 456-7890',
      clinic: 'Westside Branch',
    subject: 'Follow-up Appointment',
    message: 'I would like to schedule a follow-up appointment for my recent treatment. The doctor mentioned I should come back in 2 weeks.',
      timestamp: new Date('2024-01-13T14:20:00'),
      status: 'new',
      read: false,
      remark: ''
    }
  ]
}

const totalMessages = computed(() => allMessages.value.length)
const unreadMessages = computed(() => allMessages.value.filter(msg => !msg.read).length)
const pendingReplies = computed(() => allMessages.value.filter(msg => msg.status === 'pending' || msg.status === 'new').length)
const alWaabMessages = computed(() => allMessages.value.filter(msg => msg.clinic === 'Al Waab St').length)
const ummAlDawnMessages = computed(() => allMessages.value.filter(msg => msg.clinic === 'Umm Al Dawn St').length)

// Pagination functions
const updatePagination = () => {
  totalPages.value = Math.ceil(filteredMessages.value.length / itemsPerPage.value)
  if (currentPage.value > totalPages.value) {
    currentPage.value = 1
  }
  updatePaginatedMessages()
}

const updatePaginatedMessages = () => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value
  const endIndex = startIndex + itemsPerPage.value
  paginatedMessages.value = filteredMessages.value.slice(startIndex, endIndex)
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    updatePaginatedMessages()
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    updatePaginatedMessages()
  }
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    updatePaginatedMessages()
  }
}

// Search messages
const searchMessages = () => {
  applyCurrentFilters()
  updatePagination()
}

// Apply status and clinic filters
const applyStatusFilter = () => {
  if (statusFilter.value === 'all') {
    // Keep current filtered results
  } else if (statusFilter.value === 'new') {
    filteredMessages.value = filteredMessages.value.filter(msg => msg.status === 'new')
  } else if (statusFilter.value === 'pending') {
    filteredMessages.value = filteredMessages.value.filter(msg => msg.status === 'pending')
  } else if (statusFilter.value === 'resolved') {
    filteredMessages.value = filteredMessages.value.filter(msg => msg.status === 'resolved')
  }
  
  // Apply clinic filter
  if (clinicFilter.value !== 'all') {
    filteredMessages.value = filteredMessages.value.filter(msg => msg.clinic === clinicFilter.value)
  }
  
  updatePagination()
}

// Filter messages by status and clinic
const filterMessages = () => {
  applyCurrentFilters()
  updatePagination()
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  
  const date = dateString.toDate ? dateString.toDate() : new Date(dateString)
  const now = new Date()
  const diffInHours = (now - date) / (1000 * 60 * 60)
  
  if (diffInHours < 1) {
    return 'Just now'
  } else if (diffInHours < 24) {
    return `${Math.floor(diffInHours)}h ago`
  } else if (diffInHours < 168) { // 7 days
    return `${Math.floor(diffInHours / 24)}d ago`
  } else {
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  }
}

// Update message status in Firebase
const updateMessageStatus = async (docId, newStatus) => {
  try {
    const updateData = {
      status: newStatus,
      lastUpdated: new Date()
    }
    
    // If marking as read, also set the read field
    if (newStatus === 'read') {
      updateData.read = true
    }
    
    await updateDoc(doc(db, "contactMessages", docId), updateData)
    showNotification('Status updated successfully!', 'success')
  } catch (error) {
    console.error('Error updating message status:', error)
    showNotification('Failed to update status. Please try again.', 'error')
  }
}

// Mark message as read in Firebase
const markMessageAsRead = async (docId) => {
  try {
    await updateDoc(doc(db, "contactMessages", docId), {
      read: true,
      status: 'read',
      lastUpdated: new Date()
    })
    showNotification('Message marked as read!', 'success')
  } catch (error) {
    console.error('Error marking message as read:', error)
    showNotification('Failed to mark as read. Please try again.', 'error')
  }
}

// Update remark in Firebase
const updateRemark = async (docId, newRemark) => {
  try {
    await updateDoc(doc(db, "contactMessages", docId), {
      remark: newRemark,
      lastUpdated: new Date()
    })
    showNotification('Remark updated successfully!', 'success')
  } catch (error) {
    showNotification('Failed to update remark. Please try again.', 'error')
  }
}

// Show notification
const showNotification = (message, type = 'info') => {
  // Create a simple toast notification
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

const viewMessage = (message) => {
  selectedMessage.value = message
  if (!message.read) {
    message.read = true
    message.status = 'read'
    // Update in Firebase if not fallback data
    if (!message.id.startsWith('fallback-')) {
      updateMessageStatus(message.id, 'read')
    }
  }
}

const replyToMessage = (message) => {
  // In a real application, this would open an email client or compose modal
  alert(`Reply to ${message.email}: ${message.subject}`)
}

const deleteMessage = async (id) => {
  showDeleteModal.value = true
  messageToDelete.value = { id }
}

const confirmDeleteMessage = async () => {
  if (messageToDelete.value) {
    try {
      if (!messageToDelete.value.id.startsWith('fallback-')) {
        // Delete from Firebase
        await deleteDoc(doc(db, "contactMessages", messageToDelete.value.id))
        showNotification('Message deleted successfully!', 'success')
      } else {
        // Remove from local array
        allMessages.value = allMessages.value.filter(msg => msg.id !== messageToDelete.value.id)
        messages.value = allMessages.value
        filteredMessages.value = allMessages.value
        showNotification('Message deleted successfully!', 'success')
      }
      
      if (selectedMessage.value && selectedMessage.value.id === messageToDelete.value.id) {
        selectedMessage.value = null
      }
      
      closeDeleteModal()
    } catch (error) {
      showNotification('Failed to delete message. Please try again.', 'error')
    }
  }
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  messageToDelete.value = null
}

const markAsRead = async (message) => {
  try {
    // Update in Firebase if not fallback data
    if (!message.id.startsWith('fallback-')) {
      await markMessageAsRead(message.id)
    } else {
      // Update local state for fallback data
      message.read = true
      message.status = 'read'
      showNotification('Message marked as read!', 'success')
    }
  } catch (error) {
    console.error('Error marking message as read:', error)
    showNotification('Failed to mark as read. Please try again.', 'error')
  }
}

const markAllAsRead = async () => {
  try {
    const unreadMessages = allMessages.value.filter(msg => !msg.read && !msg.id.startsWith('fallback-'))
    
    if (unreadMessages.length === 0) {
      showNotification('No unread messages to mark!', 'info')
      return
    }
    
    // Update all unread messages in Firebase
    const promises = unreadMessages.map(msg => markMessageAsRead(msg.id))
    await Promise.all(promises)
    
    // Update local state for fallback data
    allMessages.value.forEach(message => {
      if (message.id.startsWith('fallback-') && !message.read) {
        message.read = true
        if (message.status === 'new') {
          message.status = 'read'
        }
      }
    })
    
    showNotification(`All ${unreadMessages.length} messages marked as read!`, 'success')
  } catch (error) {
    console.error('Error marking all as read:', error)
    showNotification('Failed to mark all as read. Please try again.', 'error')
  }
}

const refreshMessages = async () => {
  try {
    // Cleanup existing listener
    if (unsubscribe.value) {
      unsubscribe.value()
    }
    
    // Setup new listener
    setupRealtimeListener()
    showNotification('Messages refreshed!', 'success')
  } catch (error) {
    console.error('Error refreshing messages:', error)
    showNotification('Failed to refresh messages. Please try again.', 'error')
  }
}

const closeMessageModal = () => {
  selectedMessage.value = null
}

// Add remark to message
const addRemark = (message) => {
  const newRemark = prompt('Enter remark:', message.remark || '')
  if (newRemark !== null && newRemark !== message.remark) {
    if (!message.id.startsWith('fallback-')) {
      updateRemark(message.id, newRemark)
    } else {
      message.remark = newRemark
    }
  }
}

// Export messages to Excel
const exportToExcel = (clinicFilter = 'all') => {
  try {
    let messagesToExport = allMessages.value
    
    // Filter by clinic if specified
    if (clinicFilter !== 'all') {
      messagesToExport = allMessages.value.filter(msg => msg.clinic === clinicFilter)
    }
    
    if (messagesToExport.length === 0) {
      showNotification('No data to export', 'error')
      return
    }
    
    // Format data for Excel
    const data = messagesToExport.map(message => ({
      'Name': message.name || 'N/A',
      'Email': message.email || 'N/A',
      'Phone': message.phone || 'N/A',
      'Message': message.message || 'N/A',
      'Clinic': message.clinic || 'N/A',
      'Date': message.timestamp ? 
        (message.timestamp.toDate ? 
          message.timestamp.toDate().toLocaleString() : 
          new Date(message.timestamp).toLocaleString()) : 'N/A',
      'Status': message.status || 'N/A',
      'Read': message.read ? 'Yes' : 'No',
      'Remark': message.remark || ''
    }))
    
    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(data)
    
    // Set column widths
    const colWidths = [
      {wch: 20}, // Name
      {wch: 25}, // Email
      {wch: 15}, // Phone
      {wch: 40}, // Message
      {wch: 15}, // Clinic
      {wch: 20}, // Date
      {wch: 10}, // Status
      {wch: 8},  // Read
      {wch: 20}  // Remark
    ]
    ws['!cols'] = colWidths
    
    // Create workbook and add worksheet
    const wb = XLSX.utils.book_new()
    const sheetName = clinicFilter === 'all' ? 'All Messages' : `${clinicFilter} Messages`
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
    
    // Generate Excel file with current date in filename
    const date = new Date().toISOString().split('T')[0]
    const fileName = clinicFilter === 'all' ? 
      `all_contact_messages_${date}.xlsx` : 
      `${clinicFilter.toLowerCase().replace(/\s+/g, '_')}_messages_${date}.xlsx`
    
    XLSX.writeFile(wb, fileName)
    showNotification(`Exported ${messagesToExport.length} messages successfully!`, 'success')
  } catch (error) {
    console.error('Error exporting to Excel:', error)
    showNotification('Failed to export data. Please try again.', 'error')
  }
}

// Load messages on component mount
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
.contact-page {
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
  gap: 0.75rem;
  flex-wrap: wrap;
  align-items: center;
}

.btn-primary, .btn-secondary {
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

.btn-primary:hover, .btn-secondary:hover {
  transform: translateY(-2px);
}

.contact-stats {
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

.contact-content {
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
.messages-table-container {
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

.messages-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  background: white;
}

.messages-table thead {
  background: white;
  border-bottom: 2px solid #d1d5db;
}

.messages-table th {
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

.messages-table th:last-child {
  border-right: none;
}

.messages-table td {
  padding: 1rem 0.75rem;
  border-bottom: 1px solid #e5e7eb;
  border-right: 1px solid #f3f4f6;
  vertical-align: top;
  background: white;
}

.messages-table td:last-child {
  border-right: none;
}

.messages-table tbody tr {
  border-bottom: 1px solid #e5e7eb;
}

.messages-table tbody tr:hover {
  background: white;
}

.messages-table tbody tr:hover td {
  background: white;
}

.messages-table tbody tr.unread {
  background: white;
  border-left: 4px solid #f59e0b;
}

.messages-table tbody tr.unread td {
  background: white;
}

.messages-table tbody tr.unread:hover {
  background: white;
}

.messages-table tbody tr.unread:hover td {
  background: white;
}

/* Table Cell Styles */
.name-cell {
  min-width: 120px;
  font-weight: 500;
}

.sender-info strong {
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

.clinic-cell {
  min-width: 100px;
}

.clinic-text {
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 500;
}

.message-cell {
  min-width: 250px;
  max-width: 400px;
  word-wrap: break-word;
}

.message-preview strong {
  color: #1f2937;
  font-weight: 600;
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.message-text {
  color: #4b5563;
  font-size: 0.875rem;
  line-height: 1.5;
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-height: 120px;
  overflow-y: auto;
  padding: 0.5rem;
  background: white;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
}

.date-cell {
  min-width: 100px;
}

.date-text {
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

.status-badge.new {
  background: #fef3c7;
  color: #92400e;
  border-color: #f59e0b;
}

.status-badge.pending {
  background: #dbeafe;
  color: #1e40af;
  border-color: #3b82f6;
}

.status-badge.resolved {
  background: #d1fae5;
  color: #065f46;
  border-color: #10b981;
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

.btn-reply {
  background: #d1fae5;
  color: #065f46;
}

.btn-reply:hover {
  background: #a7f3d0;
  transform: translateY(-1px);
}

.btn-remark {
  background: #fef3c7;
  color: #92400e;
}

.btn-remark:hover {
  background: #fde68a;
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

.message-modal {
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

.message-detail {
  padding: 1.5rem;
}

.message-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.sender-details h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.sender-details p {
  margin: 0 0 0.25rem 0;
  color: #6b7280;
}

.message-detail-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}

.message-detail-date {
  font-size: 0.875rem;
  color: #6b7280;
}

.message-detail-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.message-detail-content h4 {
  margin: 0 0 1rem 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
}

.message-text {
  color: #374151;
  line-height: 1.6;
  white-space: pre-wrap;
}

.message-detail-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.btn-view, .btn-reply, .btn-delete, .btn-mark-read {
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

.btn-view {
  background: #dbeafe;
  color: #1e40af;
}

.btn-reply {
  background: #d1fae5;
  color: #065f46;
}

.btn-delete {
  background: #fee2e2;
  color: #dc2626;
}

.btn-mark-read {
  background: #fef3c7;
  color: #92400e;
}

.btn-view:hover, .btn-reply:hover, .btn-delete:hover, .btn-mark-read:hover {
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
  .messages-table {
    font-size: 0.8rem;
  }
  
  .messages-table th,
  .messages-table td {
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
  .contact-stats {
    grid-template-columns: 1fr;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 0.5rem;
    align-items: stretch;
  }
  
  .header-actions button {
    width: 100%;
    justify-content: center;
  }
  
  .filter-options {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .search-box {
    min-width: 200px;
  }
  
  .messages-table-container {
    overflow-x: scroll;
  }
  
  .messages-table {
    min-width: 800px;
    font-size: 0.75rem;
  }
  
  .messages-table th,
  .messages-table td {
    padding: 0.5rem 0.25rem;
  }
  
  .message-cell {
    max-width: 200px;
  }
  
  .message-text {
    max-height: 80px;
    font-size: 0.8rem;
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
  
  .message-detail-actions {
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
  .messages-table {
    min-width: 600px;
  }
  
  .messages-table th,
  .messages-table td {
    padding: 0.375rem 0.125rem;
  }
  
  .message-cell {
    max-width: 150px;
  }
  
  .message-text {
    max-height: 60px;
    font-size: 0.75rem;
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
</style>
