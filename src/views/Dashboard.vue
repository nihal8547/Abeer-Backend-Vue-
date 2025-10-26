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
          <h3>Today's Bookings</h3>
          <p class="stat-number">{{ stats.todayBookings }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <Percent size="24" />
        </div>
        <div class="stat-content">
          <h3>Active Offers</h3>
          <p class="stat-number">{{ stats.activeOffers }}</p>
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
          <Phone size="24" />
        </div>
        <div class="stat-content">
          <h3>Contact Messages</h3>
          <p class="stat-number">{{ stats.totalContacts }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">
          <TrendingUp size="24" />
        </div>
        <div class="stat-content">
          <h3>This Week Bookings</h3>
          <p class="stat-number">{{ stats.weekBookings }}</p>
        </div>
      </div>
    </div>

    <div class="dashboard-content">
      <div class="recent-bookings">
        <h2>Recent Bookings</h2>
        <div class="bookings-list">
          <div v-for="booking in recentBookings" :key="booking.id" class="booking-item">
            <div class="booking-info">
              <h4>{{ booking.patientName }}</h4>
              <p>{{ booking.doctorName }} - {{ booking.date }}</p>
            </div>
            <span class="booking-status" :class="booking.status">{{ booking.status }}</span>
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
            <span>View Bookings</span>
          </router-link>
          <router-link to="/offers" class="action-card">
            <Percent size="32" />
            <span>Manage Offers</span>
          </router-link>
          <router-link to="/testimonials" class="action-card">
            <MessageSquare size="32" />
            <span>Testimonials</span>
          </router-link>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Users, Calendar, Percent, MessageSquare, Phone, TrendingUp } from 'lucide-vue-next'
import { doctorService, offerService, testimonialService, bookingService, contactService } from '../firebase/services'

const loading = ref(true)
const error = ref(null)

const stats = ref({
  totalDoctors: 0,
  todayBookings: 0,
  activeOffers: 0,
  totalTestimonials: 0,
  totalContacts: 0,
  weekBookings: 0
})

const recentBookings = ref([])
const doctors = ref([])
const offers = ref([])
const testimonials = ref([])
const bookings = ref([])
const contacts = ref([])

const todayBookings = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return bookings.value.filter(booking => booking.date === today)
})

const activeOffers = computed(() => {
  return offers.value.filter(offer => offer.status === 'active')
})

const weekBookings = computed(() => {
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  return bookings.value.filter(booking => new Date(booking.date) >= oneWeekAgo)
})

const loadDashboardData = async () => {
  try {
    loading.value = true
    error.value = null
    
    // Load all data in parallel
    const [doctorsData, offersData, testimonialsData, bookingsData, contactsData] = await Promise.all([
      doctorService.getAll(),
      offerService.getAll(),
      testimonialService.getAll(),
      bookingService.getAll(),
      contactService.getAll()
    ])

    doctors.value = doctorsData || []
    offers.value = offersData || []
    testimonials.value = testimonialsData || []
    bookings.value = bookingsData || []
    contacts.value = contactsData || []

    // Update stats
    stats.value = {
      totalDoctors: doctors.value.length,
      todayBookings: todayBookings.value.length,
      activeOffers: activeOffers.value.length,
      totalTestimonials: testimonials.value.length,
      totalContacts: contacts.value.length,
      weekBookings: weekBookings.value.length
    }

    // Get recent bookings (last 5)
    recentBookings.value = bookings.value
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5)
      .map(booking => ({
        id: booking.id,
        patientName: booking.patientName || booking.name,
        doctorName: booking.doctorName || booking.doctor,
        date: booking.date,
        status: booking.status
      }))

  } catch (err) {
    console.error('Error loading dashboard data:', err)
    error.value = err.message || 'Failed to load dashboard data'
    
    // Fallback to static data if Firebase fails
    stats.value = {
      totalDoctors: 12,
      todayBookings: 8,
      activeOffers: 5,
      totalTestimonials: 24,
      totalContacts: 15,
      weekBookings: 35
    }
    recentBookings.value = [
      { id: 1, patientName: 'John Doe', doctorName: 'Dr. Smith', date: '2024-01-15 10:00', status: 'confirmed' },
      { id: 2, patientName: 'Jane Wilson', doctorName: 'Dr. Johnson', date: '2024-01-15 11:30', status: 'pending' },
      { id: 3, patientName: 'Mike Brown', doctorName: 'Dr. Davis', date: '2024-01-15 14:00', status: 'confirmed' },
      { id: 4, patientName: 'Sarah Lee', doctorName: 'Dr. Wilson', date: '2024-01-15 15:30', status: 'cancelled' }
    ]
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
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
  grid-template-columns: repeat(2, 1fr);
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

@media (max-width: 768px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .actions-grid {
    grid-template-columns: 1fr;
  }
}
</style>
