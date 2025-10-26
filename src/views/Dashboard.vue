<template>
  <div class="dashboard">
    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading dashboard data...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <h3>Error Loading Dashboard</h3>
      <p>{{ error }}</p>
      <button @click="loadDashboardData" class="btn-primary">Try Again</button>
    </div>

    <!-- Dashboard Content -->
    <div v-else>
      <div class="dashboard-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome to the clinic management system</p>
      </div>
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">
            <Users size="24" />
          </div>
          <div class="stat-content">
            <h3>Total Doctors</h3>
            <p class="stat-number">{{ stats.totalDoctors }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <Calendar size="24" />
          </div>
          <div class="stat-content">
            <h3>Total Appointments</h3>
            <p class="stat-number">{{ stats.totalAppointments }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <Clock size="24" />
          </div>
          <div class="stat-content">
            <h3>Today's Appointments</h3>
            <p class="stat-number">{{ stats.todayAppointments }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <MailOpen size="24" />
          </div>
          <div class="stat-content">
            <h3>Unread Appointments</h3>
            <p class="stat-number">{{ stats.unreadAppointments }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <Building size="24" />
          </div>
          <div class="stat-content">
            <h3>Al Waab St</h3>
            <p class="stat-number">{{ stats.alWaabAppointments }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <Building size="24" />
          </div>
          <div class="stat-content">
            <h3>Umm Al Dawn St</h3>
            <p class="stat-number">{{ stats.ummAlDawnAppointments }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <CheckCircle size="24" />
          </div>
          <div class="stat-content">
            <h3>Completed</h3>
            <p class="stat-number">{{ stats.completedAppointments }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <Phone size="24" />
          </div>
          <div class="stat-content">
            <h3>Contact Messages</h3>
            <p class="stat-number">{{ stats.totalContacts }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <MessageSquare size="24" />
          </div>
          <div class="stat-content">
            <h3>Testimonials</h3>
            <p class="stat-number">{{ stats.totalTestimonials }}</p>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <Percent size="24" />
          </div>
          <div class="stat-content">
            <h3>Offers</h3>
            <p class="stat-number">{{ stats.totalOffers }}</p>
          </div>
        </div>
      </div>

    <div class="dashboard-content">
      <div class="recent-bookings">
        <h2>Recent Appointments</h2>
        <div class="bookings-list">
          <div v-for="appointment in recentAppointments" :key="appointment.id" class="booking-item">
            <div class="booking-info">
              <h4>{{ appointment.patientName }}</h4>
              <p>{{ appointment.treatment }} - {{ appointment.clinic }}</p>
              <p class="appointment-date">{{ formatDate(appointment.date) }}</p>
            </div>
            <div class="booking-status-container">
              <span class="booking-status" :class="appointment.status">{{ appointment.status }}</span>
              <span v-if="!appointment.read" class="unread-indicator">New</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="quick-actions">
        <h2>Quick Actions</h2>
        <div class="actions-grid">
          <router-link to="/doctors" class="action-card">
            <Users size="32" />
            <span>Manage Doctors</span>
          </router-link>
          <router-link to="/booking" class="action-card">
            <Calendar size="32" />
            <span>View Appointments</span>
          </router-link>
          <router-link to="/services" class="action-card">
            <Building size="32" />
            <span>Manage Services</span>
          </router-link>
          <router-link to="/offers" class="action-card">
            <Percent size="32" />
            <span>Manage Offers</span>
          </router-link>
          <router-link to="/testimonials" class="action-card">
            <MessageSquare size="32" />
            <span>Testimonials</span>
          </router-link>
          <router-link to="/contact" class="action-card">
            <Phone size="32" />
            <span>Contact Messages</span>
          </router-link>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { Users, Calendar, Percent, MessageSquare, Phone, TrendingUp, Building, MailOpen, CheckCircle, Clock } from 'lucide-vue-next'
import { db } from '../firebase/config'
import { collection, onSnapshot, query, orderBy, where } from 'firebase/firestore'

const loading = ref(true)
const error = ref(null)

const stats = ref({
  totalDoctors: 0,
  totalAppointments: 0,
  todayAppointments: 0,
  unreadAppointments: 0,
  totalOffers: 0,
  totalTestimonials: 0,
  totalContacts: 0,
  unreadContacts: 0,
  alWaabAppointments: 0,
  ummAlDawnAppointments: 0,
  completedAppointments: 0
})

const recentAppointments = ref([])
const doctors = ref([])
const offers = ref([])
const testimonials = ref([])
const appointments = ref([])
const contacts = ref([])
const services = ref([])

// Real-time listeners
const unsubscribeFunctions = ref([])

const todayAppointments = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return appointments.value.filter(apt => {
    const aptDate = apt.appointmentDate?.toDate ? apt.appointmentDate.toDate() : new Date(apt.appointmentDate)
    return aptDate.toISOString().split('T')[0] === today
  })
})

const unreadAppointments = computed(() => {
  return appointments.value.filter(apt => !apt.read)
})

const unreadContacts = computed(() => {
  return contacts.value.filter(contact => !contact.read)
})

const alWaabAppointments = computed(() => {
  return appointments.value.filter(apt => apt.clinic === 'Al Waab St')
})

const ummAlDawnAppointments = computed(() => {
  return appointments.value.filter(apt => apt.clinic === 'Umm Al Dawn St')
})

const completedAppointments = computed(() => {
  return appointments.value.filter(apt => apt.status === 'Completed' || apt.status === 'completed')
})

const setupRealtimeListeners = () => {
  try {
    loading.value = true
    error.value = null

    // Listen to doctors collection
    const doctorsQuery = query(collection(db, "doctors"), orderBy("createdAt", "desc"))
    const unsubscribeDoctors = onSnapshot(doctorsQuery, (snapshot) => {
      doctors.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      updateStats()
    })

    // Listen to appointments collection
    const appointmentsQuery = query(collection(db, "appointments"), orderBy("appointmentDate", "desc"))
    const unsubscribeAppointments = onSnapshot(appointmentsQuery, (snapshot) => {
      appointments.value = snapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          appointmentDate: data.appointmentDate?.toDate ? data.appointmentDate.toDate() : new Date(data.appointmentDate || 0)
        }
      })
      updateStats()
      updateRecentAppointments()
    })

    // Listen to offers collection
    const offersQuery = query(collection(db, "offers"), orderBy("createdAt", "desc"))
    const unsubscribeOffers = onSnapshot(offersQuery, (snapshot) => {
      offers.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      updateStats()
    })

    // Listen to testimonials collection
    const testimonialsQuery = query(collection(db, "testimonials"), orderBy("createdAt", "desc"))
    const unsubscribeTestimonials = onSnapshot(testimonialsQuery, (snapshot) => {
      testimonials.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      updateStats()
    })

    // Listen to contact messages collection
    const contactsQuery = query(collection(db, "contactMessages"), orderBy("timestamp", "desc"))
    const unsubscribeContacts = onSnapshot(contactsQuery, (snapshot) => {
      contacts.value = snapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(data.timestamp || 0)
        }
      })
      updateStats()
    })

    // Listen to services collection
    const servicesQuery = query(collection(db, "services"), orderBy("createdAt", "desc"))
    const unsubscribeServices = onSnapshot(servicesQuery, (snapshot) => {
      services.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      updateStats()
    })

    // Store unsubscribe functions
    unsubscribeFunctions.value = [
      unsubscribeDoctors,
      unsubscribeAppointments,
      unsubscribeOffers,
      unsubscribeTestimonials,
      unsubscribeContacts,
      unsubscribeServices
    ]

    loading.value = false
    error.value = null

  } catch (err) {
    console.error('Error setting up real-time listeners:', err)
    error.value = err.message || 'Failed to load dashboard data'
    loading.value = false
  }
}

const updateStats = () => {
  stats.value = {
    totalDoctors: doctors.value.length,
    totalAppointments: appointments.value.length,
    todayAppointments: todayAppointments.value.length,
    unreadAppointments: unreadAppointments.value.length,
    totalOffers: offers.value.length,
    totalTestimonials: testimonials.value.length,
    totalContacts: contacts.value.length,
    unreadContacts: unreadContacts.value.length,
    alWaabAppointments: alWaabAppointments.value.length,
    ummAlDawnAppointments: ummAlDawnAppointments.value.length,
    completedAppointments: completedAppointments.value.length
  }
}

const updateRecentAppointments = () => {
  recentAppointments.value = appointments.value
    .sort((a, b) => b.appointmentDate - a.appointmentDate)
    .slice(0, 5)
    .map(appointment => ({
      id: appointment.id,
      patientName: appointment.name,
      treatment: appointment.treatment,
      clinic: appointment.clinic,
      date: appointment.appointmentDate,
      status: appointment.status,
      read: appointment.read
    }))
}

const formatDate = (date) => {
  if (!date) return 'N/A'
  const d = new Date(date)
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadDashboardData = () => {
  setupRealtimeListeners()
}

onMounted(() => {
  loadDashboardData()
})

onUnmounted(() => {
  // Clean up all real-time listeners
  unsubscribeFunctions.value.forEach(unsubscribe => {
    if (unsubscribe) unsubscribe()
  })
})
</script>

<style scoped>
.dashboard {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
}

.dashboard-header {
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  margin: 0 0 0.5rem 0;
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
}

.dashboard-header p {
  margin: 0;
  color: #6b7280;
  font-size: 1rem;
}

/* Loading and Error States */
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
  color: #dc2626;
  font-size: 1.25rem;
}

.error-state p {
  margin: 0 0 1.5rem 0;
  color: #6b7280;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.stats-grid {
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

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.recent-bookings, .quick-actions {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.recent-bookings h2, .quick-actions h2 {
  margin: 0 0 1.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.bookings-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.booking-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border-left: 4px solid #e5e7eb;
}

.booking-info h4 {
  margin: 0 0 0.25rem 0;
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
}

.booking-info p {
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
}

.appointment-date {
  font-size: 0.75rem !important;
  color: #9ca3af !important;
  margin-top: 0.25rem !important;
}

.booking-status-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.unread-indicator {
  background: #fef3c7;
  color: #92400e;
  padding: 0.125rem 0.5rem;
  border-radius: 12px;
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
}

.booking-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.booking-status.confirmed {
  background: #d1fae5;
  color: #065f46;
}

.booking-status.pending {
  background: #fef3c7;
  color: #92400e;
}

.booking-status.cancelled {
  background: #fee2e2;
  color: #991b1b;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 8px;
  text-decoration: none;
  color: #374151;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.action-card:hover {
  background: #e5e7eb;
  border-color: #667eea;
  transform: translateY(-2px);
}

.action-card span {
  font-weight: 500;
  text-align: center;
}

@media (max-width: 1024px) {
  .actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .actions-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
