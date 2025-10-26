<template>
  <section id="stats" class="stats section light-background" itemscope itemtype="https://schema.org/Service">
    <div class="container" data-aos="fade-up" data-aos-delay="100">
      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Loading statistics...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <h3>Unable to Load Statistics</h3>
        <p>Please check back later</p>
      </div>

      <!-- Stats Display -->
      <div v-else class="row gy-4">
        <!-- Happy Patients Stat -->
        <div class="col-lg-3 col-md-6">
          <div class="stats-item text-center w-100 h-100" itemprop="serviceType">
            <i class="bi bi-emoji-smile fs-1 mb-3" aria-hidden="true"></i>
            <span 
              data-purecounter-start="0" 
              :data-purecounter-end="stats.happyPatients || 51260" 
              data-purecounter-duration="1" 
              class="purecounter" 
              itemprop="numberOfPatients"
            >{{ stats.happyPatients || 51260 }}</span>
            <p itemprop="description">Happy Patients</p>
          </div>
        </div><!-- End Stats Item -->

        <!-- Successful Treatments Stat -->
        <div class="col-lg-3 col-md-6">
          <div class="stats-item text-center w-100 h-100" itemprop="serviceType">
            <i class="bi bi-check2-circle fs-1 mb-3" aria-hidden="true"></i>
            <span 
              data-purecounter-start="0" 
              :data-purecounter-end="stats.successfulTreatments || 51259" 
              data-purecounter-duration="1" 
              class="purecounter" 
              itemprop="numberOfTreatments"
            >{{ stats.successfulTreatments || 51259 }}</span>
            <p itemprop="description">Successful Treatments</p>
          </div>
        </div><!-- End Stats Item -->

        <!-- Years of Experience Stat -->
        <div class="col-lg-3 col-md-6">
          <div class="stats-item text-center w-100 h-100" itemprop="serviceType">
            <i class="bi bi-calendar3 fs-1 mb-3" aria-hidden="true"></i>
            <span 
              data-purecounter-start="0" 
              :data-purecounter-end="stats.yearsExperience || 14" 
              data-purecounter-duration="1" 
              class="purecounter" 
              itemprop="yearsOfExperience"
            >{{ stats.yearsExperience || 14 }}</span>
            <p itemprop="description">Years Experience</p>
          </div>
        </div><!-- End Stats Item -->

        <!-- Expert Dentists Stat -->
        <div class="col-lg-3 col-md-6">
          <div class="stats-item text-center w-100 h-100" itemprop="serviceType">
            <i class="bi bi-people fs-1 mb-3" aria-hidden="true"></i>
            <span 
              data-purecounter-start="0" 
              :data-purecounter-end="stats.expertDentists || 12" 
              data-purecounter-duration="1" 
              class="purecounter" 
              itemprop="numberOfExperts"
            >{{ stats.expertDentists || 12 }}</span>
            <p itemprop="description">Expert Dentists</p>
          </div>
        </div><!-- End Stats Item -->
      </div>
    </div>

    <!-- Structured Data for Stats (SEO) -->
    <div ref="structuredDataRef" style="display: none;" v-html="structuredData"></div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { statsService } from '../firebase/services'

// Reactive data
const stats = ref({
  happyPatients: 51260,
  successfulTreatments: 51259,
  yearsExperience: 14,
  expertDentists: 12
})

// Static organization data
const organizationData = {
  organizationName: 'Al Abeer Dental Center',
  serviceType: 'Dental Services',
  facebookUrl: 'https://www.facebook.com/abeerdentalcentre',
  instagramUrl: 'https://www.instagram.com/abeer_dental'
}
const loading = ref(false)
const error = ref(null)
const structuredDataRef = ref(null)
let unsubscribe = null

// Computed structured data for SEO
const structuredData = computed(() => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": organizationData.organizationName,
    "serviceType": organizationData.serviceType,
    "statistics": {
      "happyPatients": {
        "@type": "QuantitativeValue",
        "value": stats.value.happyPatients.toString(),
        "unitCode": "C62"
      },
      "successfulTreatments": {
        "@type": "QuantitativeValue",
        "value": stats.value.successfulTreatments.toString(),
        "unitCode": "C62"
      },
      "yearsOfExperience": {
        "@type": "QuantitativeValue",
        "value": stats.value.yearsExperience.toString(),
        "unitCode": "Y52"
      },
      "expertDentists": {
        "@type": "QuantitativeValue",
        "value": stats.value.expertDentists.toString(),
        "unitCode": "C62"
      }
    },
    "sameAs": [
      organizationData.facebookUrl,
      organizationData.instagramUrl
    ].filter(url => url && url.trim() !== '')
  })
})

// Load stats from Firebase
const loadStats = async () => {
  try {
    loading.value = true
    error.value = null
    
    // Use real-time subscription
    unsubscribe = statsService.subscribe((data) => {
      if (data && data.length > 0) {
        const serverStats = data[0]
        // Only update the core statistics, keep organization data static
        stats.value = {
          happyPatients: serverStats.happyPatients || 51260,
          successfulTreatments: serverStats.successfulTreatments || 51259,
          yearsExperience: serverStats.yearsExperience || 14,
          expertDentists: serverStats.expertDentists || 12
        }
      }
      loading.value = false
    })
    
  } catch (err) {
    error.value = err.message || 'Failed to load statistics'
    loading.value = false
    console.error('Error loading stats:', err)
  }
}

// Initialize PureCounter if available
const initializePureCounter = () => {
  if (window.PureCounter) {
    new window.PureCounter()
  } else {
    // Fallback: try to load PureCounter from CDN
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/purecounter@1.0.0/dist/purecounter.min.js'
    script.onload = () => {
      if (window.PureCounter) {
        new window.PureCounter()
      }
    }
    document.head.appendChild(script)
  }
}

// Move structured data to document head
const moveStructuredDataToHead = () => {
  if (structuredDataRef.value) {
    // Remove existing structured data script if any
    const existingScript = document.querySelector('script[data-stats-structured-data]')
    if (existingScript) {
      existingScript.remove()
    }
    
    // Create new script element
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-stats-structured-data', 'true')
    script.textContent = structuredData.value
    document.head.appendChild(script)
  }
}

// Load stats on component mount
onMounted(() => {
  loadStats()
  
  // Initialize PureCounter after a short delay to ensure DOM is ready
  setTimeout(() => {
    initializePureCounter()
  }, 100)
  
  // Move structured data to head after DOM is ready
  setTimeout(() => {
    moveStructuredDataToHead()
  }, 200)
})

// Watch for changes in structured data and update
watch(structuredData, () => {
  nextTick(() => {
    moveStructuredDataToHead()
  })
}, { deep: true })

// Cleanup on unmount
onUnmounted(() => {
  if (unsubscribe) {
    unsubscribe()
  }
  
  // Remove structured data script
  const existingScript = document.querySelector('script[data-stats-structured-data]')
  if (existingScript) {
    existingScript.remove()
  }
})
</script>

<style scoped>
.stats.section {
  padding: 80px 0;
  background: #f8fafc;
}

.light-background {
  background: #f8fafc;
}

.stats-item {
  padding: 2rem 1rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.stats-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.stats-item i {
  color: #667eea;
  margin-bottom: 1rem;
}

.stats-item .purecounter {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  display: block;
  margin-bottom: 0.5rem;
}

.stats-item p {
  margin: 0;
  color: #6b7280;
  font-size: 1rem;
  font-weight: 500;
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

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #ef4444;
}

.error-state h3 {
  margin: 0 0 0.5rem 0;
  color: #1f2937;
}

.error-state p {
  margin: 0;
  color: #6b7280;
}

/* Responsive Design */
@media (max-width: 768px) {
  .stats.section {
    padding: 60px 0;
  }
  
  .stats-item {
    padding: 1.5rem 1rem;
    margin-bottom: 1rem;
  }
  
  .stats-item .purecounter {
    font-size: 2rem;
  }
  
  .stats-item i {
    font-size: 2rem !important;
  }
}

@media (max-width: 480px) {
  .stats-item .purecounter {
    font-size: 1.75rem;
  }
  
  .stats-item i {
    font-size: 1.75rem !important;
  }
}
</style>
