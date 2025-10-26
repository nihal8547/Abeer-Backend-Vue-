import { createRouter, createWebHistory } from 'vue-router'
import { requireAuth, requireGuest } from '../firebase/auth'
import Dashboard from '../views/Dashboard.vue'
import Offers from '../views/Offers.vue'
import Doctors from '../views/Doctors.vue'
import Testimonials from '../views/Testimonials.vue'
import Contact from '../views/Contact.vue'
import Booking from '../views/Booking.vue'
import Login from '../views/Login.vue'
import Stats from '../views/Stats.vue'
import PublicStats from '../views/PublicStats.vue'
import Services from '../views/Services.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    beforeEnter: requireGuest,
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    beforeEnter: requireAuth,
    meta: { requiresAuth: true }
  },
  {
    path: '/offers',
    name: 'Offers',
    component: Offers,
    beforeEnter: requireAuth,
    meta: { requiresAuth: true }
  },
  {
    path: '/doctors',
    name: 'Doctors',
    component: Doctors,
    beforeEnter: requireAuth,
    meta: { requiresAuth: true }
  },
  {
    path: '/testimonials',
    name: 'Testimonials',
    component: Testimonials,
    beforeEnter: requireAuth,
    meta: { requiresAuth: true }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: Contact,
    beforeEnter: requireAuth,
    meta: { requiresAuth: true }
  },
  {
    path: '/booking',
    name: 'Booking',
    component: Booking,
    beforeEnter: requireAuth,
    meta: { requiresAuth: true }
  },
  {
    path: '/stats',
    name: 'Stats',
    component: Stats,
    beforeEnter: requireAuth,
    meta: { requiresAuth: true }
  },
  {
    path: '/services',
    name: 'Services',
    component: Services,
    beforeEnter: requireAuth,
    meta: { requiresAuth: true }
  },
  {
    path: '/public-stats',
    name: 'PublicStats',
    component: PublicStats,
    meta: { requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
