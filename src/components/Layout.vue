<template>
  <div class="admin-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    <!-- Sidebar -->
    <aside class="sidebar" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <div class="sidebar-header">
        <h2 v-if="!sidebarCollapsed">Clinic Admin</h2>
        <button @click="toggleSidebar" class="toggle-btn">
          <Menu v-if="sidebarCollapsed" size="20" />
          <X v-else size="20" />
        </button>
      </div>
      
      <nav class="sidebar-nav">
        <router-link 
          v-for="item in menuItems" 
          :key="item.name"
          :to="item.path" 
          class="nav-item"
          :class="{ active: $route.name === item.name }"
        >
          <component :is="item.icon" size="20" />
          <span v-if="!sidebarCollapsed">{{ item.label }}</span>
        </router-link>
        
        <!-- Logout Button in Sidebar -->
        <div class="sidebar-logout">
          <button @click="handleLogout" class="logout-btn" :class="{ 'loading': loggingOut }">
            <LogOut v-if="!loggingOut" size="20" />
            <div v-else class="loading-spinner-small"></div>
            <span v-if="!sidebarCollapsed">{{ loggingOut ? 'Logging out...' : 'Logout' }}</span>
          </button>
        </div>
      </nav>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <header class="top-header">
        <div class="header-left">
          <h1>{{ currentPageTitle }}</h1>
        </div>
        <div class="header-right">
          <div class="user-info" @click="toggleUserMenu">
            <span>{{ user?.email || 'Admin User' }}</span>
            <div class="user-avatar">{{ getUserInitials() }}</div>
            <ChevronDown size="16" class="dropdown-icon" />
          </div>
          
          <!-- User Dropdown Menu -->
          <div v-if="showUserMenu" class="user-dropdown">
            <div class="dropdown-item">
              <User size="16" />
              <span>Profile</span>
            </div>
            <div class="dropdown-item">
              <Settings size="16" />
              <span>Settings</span>
            </div>
            <div class="dropdown-divider"></div>
            <div class="dropdown-item logout" @click="handleLogout" :class="{ 'loading': loggingOut }">
              <LogOut v-if="!loggingOut" size="16" />
              <div v-else class="loading-spinner-small"></div>
              <span>{{ loggingOut ? 'Logging out...' : 'Logout' }}</span>
            </div>
          </div>
        </div>
      </header>
      
      <div class="content-area">
        <router-view />
      </div>
    </main>

    <!-- Logout Confirmation Modal -->
    <div v-if="showLogoutConfirm" class="modal-overlay" @click="cancelLogout">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Confirm Logout</h3>
        </div>
        <div class="modal-body">
          <p>Are you sure you want to logout? You will need to sign in again to access the admin panel.</p>
        </div>
        <div class="modal-actions">
          <button @click="cancelLogout" class="btn-secondary">Cancel</button>
          <button @click="confirmLogout" class="btn-danger" :disabled="loggingOut">
            <span v-if="loggingOut" class="loading-spinner-small"></span>
            {{ loggingOut ? 'Logging out...' : 'Logout' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../firebase/auth'
import { authService } from '../firebase/auth'
import { 
  LayoutDashboard, 
  Percent, 
  Users, 
  MessageSquare, 
  Phone, 
  Calendar,
  BarChart3,
  Settings,
  Menu,
  X,
  ChevronDown,
  User,
  LogOut
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const sidebarCollapsed = ref(false)
const showUserMenu = ref(false)
const loggingOut = ref(false)
const showLogoutConfirm = ref(false)

// Authentication
const { user } = useAuth()

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { name: 'Offers', path: '/offers', icon: Percent, label: 'Offers' },
  { name: 'Doctors', path: '/doctors', icon: Users, label: 'Doctors' },
  { name: 'Services', path: '/services', icon: Settings, label: 'Services' },
  { name: 'Testimonials', path: '/testimonials', icon: MessageSquare, label: 'Testimonials' },
  { name: 'Contact', path: '/contact', icon: Phone, label: 'Contact' },
  { name: 'Booking', path: '/booking', icon: Calendar, label: 'Booking' },
  { name: 'Stats', path: '/stats', icon: BarChart3, label: 'Statistics' }
]

const currentPageTitle = computed(() => {
  const currentItem = menuItems.find(item => item.name === route.name)
  return currentItem ? currentItem.label : 'Dashboard'
})

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
  console.log('Sidebar collapsed:', sidebarCollapsed.value)
}

// Authentication methods
const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

const getUserInitials = () => {
  if (user.value?.email) {
    return user.value.email.charAt(0).toUpperCase()
  }
  return 'A'
}

const handleLogout = () => {
  showUserMenu.value = false // Close dropdown
  showLogoutConfirm.value = true
}

const confirmLogout = async () => {
  try {
    loggingOut.value = true
    showLogoutConfirm.value = false
    
    // Show loading state
    const result = await authService.signOut()
    
    if (result.success) {
      // Clear any additional app state
      localStorage.removeItem('clinic_user')
      sessionStorage.removeItem('clinic_user')
      
      // Redirect to login
      router.push('/login')
    } else {
      console.error('Logout failed:', result.error)
      // Still redirect to login even if logout fails
      router.push('/login')
    }
  } catch (error) {
    console.error('Logout error:', error)
    // Redirect to login even on error
    router.push('/login')
  } finally {
    loggingOut.value = false
  }
}

const cancelLogout = () => {
  showLogoutConfirm.value = false
}

// Close user menu when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest('.user-info') && !event.target.closest('.user-dropdown')) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: #f8fafc;
  overflow: hidden;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  transition: all 0.3s ease;
}

.sidebar {
  width: 250px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  transition: width 0.3s ease;
  overflow: hidden;
  box-shadow: 2px 0 10px rgba(0,0,0,0.1);
}

.sidebar-collapsed {
  width: 70px;
}

.sidebar-header {
  padding: 1.5rem 1rem;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  white-space: nowrap;
}

.toggle-btn {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.toggle-btn:hover {
  background-color: rgba(255,255,255,0.1);
}

.sidebar-nav {
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 80px);
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  color: rgba(255,255,255,0.8);
  text-decoration: none;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background-color: rgba(255,255,255,0.1);
  color: white;
}

.nav-item.active {
  background-color: rgba(255,255,255,0.15);
  color: white;
  border-left-color: white;
}

.nav-item span {
  margin-left: 0.75rem;
  white-space: nowrap;
}

/* Sidebar Logout Button */
.sidebar-logout {
  margin-top: auto;
  padding: 1rem;
  border-top: 1px solid rgba(255,255,255,0.1);
  margin-bottom: 0;
}

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  background: rgba(220, 38, 38, 0.1);
  border: 1px solid rgba(220, 38, 38, 0.3);
  border-radius: 8px;
  color: #fca5a5;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  gap: 0.75rem;
}

.logout-btn:hover {
  background: rgba(220, 38, 38, 0.2);
  border-color: rgba(220, 38, 38, 0.5);
  color: #f87171;
  transform: translateY(-1px);
}

.logout-btn.loading {
  opacity: 0.7;
  cursor: not-allowed;
}

.logout-btn span {
  margin-left: 0;
  white-space: nowrap;
}

.logout-btn .loading-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid #fca5a5;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100vh;
  width: calc(100vw - 250px);
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 250px;
  transition: all 0.3s ease;
}

.admin-layout.sidebar-collapsed .main-content {
  width: calc(100vw - 70px);
  left: 70px;
}

.top-header {
  background: white;
  padding: 1rem 2rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.header-left h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a202c;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.user-info:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.user-info span {
  color: #4a5568;
  font-weight: 500;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
}

.dropdown-icon {
  transition: transform 0.2s ease;
}

.user-info:hover .dropdown-icon {
  transform: rotate(180deg);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  min-width: 200px;
  z-index: 1000;
  margin-top: 0.5rem;
  overflow: hidden;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
  color: #374151;
}

.dropdown-item:hover {
  background: #f3f4f6;
}

.dropdown-item.logout {
  color: #dc2626;
  font-weight: 600;
}

.dropdown-item.logout:hover {
  background: #fef2f2;
  color: #b91c1c;
}

.dropdown-item.logout span {
  font-weight: 600;
}

.dropdown-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 0.25rem 0;
}

.loading-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid #dc2626;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
}

.dropdown-item.loading {
  opacity: 0.7;
  cursor: not-allowed;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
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
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  max-width: 400px;
  width: 90%;
  overflow: hidden;
}

.modal-header {
  padding: 1.5rem 1.5rem 0 1.5rem;
}

.modal-header h3 {
  margin: 0;
  color: #374151;
  font-size: 1.25rem;
  font-weight: 600;
}

.modal-body {
  padding: 1rem 1.5rem;
}

.modal-body p {
  margin: 0;
  color: #6b7280;
  line-height: 1.5;
}

.modal-actions {
  padding: 1rem 1.5rem 1.5rem 1.5rem;
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.btn-danger {
  background: #dc2626;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.btn-danger:hover:not(:disabled) {
  background: #b91c1c;
}

.btn-danger:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.content-area {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  height: calc(100vh - 80px);
  width: 100%;
  position: absolute;
  top: 80px;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f8fafc;
}

@media (max-width: 768px) {
  .admin-layout {
    width: 100vw;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
  }
  
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    height: 100vh;
    width: 250px;
    z-index: 1000;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }
  
  .sidebar:not(.sidebar-collapsed) {
    transform: translateX(0);
  }
  
  .main-content {
    width: 100vw;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
  }
  
  .admin-layout.sidebar-collapsed .main-content {
    width: 100vw;
    left: 0;
  }
  
  .content-area {
    padding: 1rem;
    height: calc(100vh - 80px);
    width: 100%;
    position: absolute;
    top: 80px;
    left: 0;
    right: 0;
    bottom: 0;
  }
  
  .top-header {
    padding: 1rem;
  }
}
</style>
