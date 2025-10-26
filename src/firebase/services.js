import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  where,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore'
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage'
import { db, storage } from './config'

// Collection names
const COLLECTIONS = {
  DOCTORS: 'doctors',
  OFFERS: 'offers',
  TESTIMONIALS: 'testimonials',
  CONTACTS: 'contacts',
  BOOKINGS: 'bookings',
  STATS: 'stats',
  SERVICES: 'services'
}

// Generic CRUD operations
export const createDocument = async (collectionName, data) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    return { id: docRef.id, ...data }
  } catch (error) {
    console.error('Error creating document:', error)
    throw error
  }
}

export const getDocuments = async (collectionName, orderByField = 'createdAt', orderDirection = 'desc') => {
  try {
    const q = query(collection(db, collectionName), orderBy(orderByField, orderDirection))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Error getting documents:', error)
    throw error
  }
}

export const updateDocument = async (collectionName, docId, data) => {
  try {
    const docRef = doc(db, collectionName, docId)
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp()
    })
    return { id: docId, ...data }
  } catch (error) {
    console.error('Error updating document:', error)
    throw error
  }
}

export const deleteDocument = async (collectionName, docId) => {
  try {
    const docRef = doc(db, collectionName, docId)
    await deleteDoc(docRef)
    return docId
  } catch (error) {
    console.error('Error deleting document:', error)
    throw error
  }
}

// Real-time listeners
export const subscribeToCollection = (collectionName, callback, orderByField = 'createdAt', orderDirection = 'desc') => {
  const q = query(collection(db, collectionName), orderBy(orderByField, orderDirection))
  
  return onSnapshot(q, (querySnapshot) => {
    const documents = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    callback(documents)
  })
}

// Specific service functions
export const doctorService = {
  async getAll() {
    return await getDocuments(COLLECTIONS.DOCTORS, 'name', 'asc')
  },
  
  async create(doctorData) {
    return await createDocument(COLLECTIONS.DOCTORS, doctorData)
  },
  
  async update(id, doctorData) {
    return await updateDocument(COLLECTIONS.DOCTORS, id, doctorData)
  },
  
  async delete(id) {
    return await deleteDocument(COLLECTIONS.DOCTORS, id)
  },
  
  subscribe(callback) {
    return subscribeToCollection(COLLECTIONS.DOCTORS, callback, 'name', 'asc')
  }
}

export const offerService = {
  async getAll() {
    return await getDocuments(COLLECTIONS.OFFERS)
  },
  
  async create(offerData) {
    return await createDocument(COLLECTIONS.OFFERS, offerData)
  },
  
  async update(id, offerData) {
    return await updateDocument(COLLECTIONS.OFFERS, id, offerData)
  },
  
  async delete(id) {
    return await deleteDocument(COLLECTIONS.OFFERS, id)
  },
  
  subscribe(callback) {
    return subscribeToCollection(COLLECTIONS.OFFERS, callback)
  }
}

export const testimonialService = {
  async getAll() {
    return await getDocuments(COLLECTIONS.TESTIMONIALS)
  },
  
  async create(testimonialData) {
    return await createDocument(COLLECTIONS.TESTIMONIALS, testimonialData)
  },
  
  async update(id, testimonialData) {
    return await updateDocument(COLLECTIONS.TESTIMONIALS, id, testimonialData)
  },
  
  async delete(id) {
    return await deleteDocument(COLLECTIONS.TESTIMONIALS, id)
  },
  
  subscribe(callback) {
    return subscribeToCollection(COLLECTIONS.TESTIMONIALS, callback)
  }
}

export const contactService = {
  async getAll() {
    return await getDocuments(COLLECTIONS.CONTACTS)
  },
  
  async create(contactData) {
    return await createDocument(COLLECTIONS.CONTACTS, contactData)
  },
  
  async update(id, contactData) {
    return await updateDocument(COLLECTIONS.CONTACTS, id, contactData)
  },
  
  async delete(id) {
    return await deleteDocument(COLLECTIONS.CONTACTS, id)
  },
  
  subscribe(callback) {
    return subscribeToCollection(COLLECTIONS.CONTACTS, callback)
  }
}

export const bookingService = {
  async getAll() {
    return await getDocuments(COLLECTIONS.BOOKINGS)
  },
  
  async create(bookingData) {
    return await createDocument(COLLECTIONS.BOOKINGS, bookingData)
  },
  
  async update(id, bookingData) {
    return await updateDocument(COLLECTIONS.BOOKINGS, id, bookingData)
  },
  
  async delete(id) {
    return await deleteDocument(COLLECTIONS.BOOKINGS, id)
  },
  
  subscribe(callback) {
    return subscribeToCollection(COLLECTIONS.BOOKINGS, callback)
  }
}

export const statsService = {
  async getAll() {
    return await getDocuments(COLLECTIONS.STATS)
  },
  
  async create(statsData) {
    return await createDocument(COLLECTIONS.STATS, statsData)
  },
  
  async update(id, statsData) {
    return await updateDocument(COLLECTIONS.STATS, id, statsData)
  },
  
  async delete(id) {
    return await deleteDocument(COLLECTIONS.STATS, id)
  },
  
  subscribe(callback) {
    return subscribeToCollection(COLLECTIONS.STATS, callback)
  },

  // Get the main stats document (assuming there's only one stats document)
  async getMainStats() {
    try {
      const stats = await this.getAll()
      return stats.length > 0 ? stats[0] : null
    } catch (error) {
      console.error('Error getting main stats:', error)
      throw error
    }
  },

  // Update main stats document
  async updateMainStats(statsData) {
    try {
      const existingStats = await this.getMainStats()
      if (existingStats) {
        return await this.update(existingStats.id, statsData)
      } else {
        return await this.create(statsData)
      }
    } catch (error) {
      console.error('Error updating main stats:', error)
      throw error
    }
  }
}

export const serviceService = {
  async getAll() {
    return await getDocuments(COLLECTIONS.SERVICES, 'createdAt', 'desc')
  },
  
  async create(serviceData) {
    return await createDocument(COLLECTIONS.SERVICES, serviceData)
  },
  
  async update(id, serviceData) {
    return await updateDocument(COLLECTIONS.SERVICES, id, serviceData)
  },
  
  async delete(id) {
    return await deleteDocument(COLLECTIONS.SERVICES, id)
  },
  
  subscribe(callback) {
    return subscribeToCollection(COLLECTIONS.SERVICES, callback, 'createdAt', 'desc')
  }
}

// Image upload and management functions
export const imageService = {
  async uploadImage(file, folder = 'offers') {
    try {
      const timestamp = Date.now()
      const fileName = `${timestamp}_${file.name}`
      const storageRef = ref(storage, `${folder}/${fileName}`)
      
      const snapshot = await uploadBytes(storageRef, file)
      const downloadURL = await getDownloadURL(snapshot.ref)
      
      return {
        fileName,
        url: downloadURL,
        size: file.size,
        type: file.type,
        uploadedAt: new Date()
      }
    } catch (error) {
      console.error('Error uploading image:', error)
      throw error
    }
  },

  async uploadMultipleImages(files, folder = 'offers') {
    try {
      const uploadPromises = Array.from(files).map(file => this.uploadImage(file, folder))
      return await Promise.all(uploadPromises)
    } catch (error) {
      console.error('Error uploading multiple images:', error)
      throw error
    }
  },

  async deleteImage(imageUrl) {
    try {
      // Extract the path from the full URL
      const url = new URL(imageUrl)
      const pathMatch = url.pathname.match(/\/o\/(.+)\?/)
      if (pathMatch) {
        const imagePath = decodeURIComponent(pathMatch[1])
        const imageRef = ref(storage, imagePath)
        await deleteObject(imageRef)
      } else {
        // Fallback: try to use the URL directly
        const imageRef = ref(storage, imageUrl)
        await deleteObject(imageRef)
      }
      return true
    } catch (error) {
      console.error('Error deleting image:', error)
      throw error
    }
  },

  async createOfferWithImage(offerData, imageFile) {
    try {
      // Upload image first
      const imageData = await this.uploadImage(imageFile, 'offers')
      
      // Create offer document with image data
      const offerWithImage = {
        ...offerData,
        image: imageData.url,
        imageFileName: imageData.fileName,
        imageSize: imageData.size,
        imageType: imageData.type
      }
      
      return await createDocument(COLLECTIONS.OFFERS, offerWithImage)
    } catch (error) {
      console.error('Error creating offer with image:', error)
      throw error
    }
  },

  async updateOfferWithImage(offerId, offerData, imageFile) {
    try {
      let imageData = null
      
      if (imageFile) {
        // Upload new image
        imageData = await this.uploadImage(imageFile, 'offers')
        
        // Delete old image if it exists
        if (offerData.oldImageUrl) {
          try {
            await this.deleteImage(offerData.oldImageUrl)
          } catch (deleteError) {
            console.warn('Could not delete old image:', deleteError)
          }
        }
      }
      
      // Update offer document
      const updateData = {
        ...offerData,
        ...(imageData && {
          image: imageData.url,
          imageFileName: imageData.fileName,
          imageSize: imageData.size,
          imageType: imageData.type
        })
      }
      
      // Remove old image fields from update data
      delete updateData.oldImageUrl
      
      return await updateDocument(COLLECTIONS.OFFERS, offerId, updateData)
    } catch (error) {
      console.error('Error updating offer with image:', error)
      throw error
    }
  },

  async deleteOfferWithImage(offerId, imageUrl) {
    try {
      // Delete image from storage
      if (imageUrl) {
        try {
          await this.deleteImage(imageUrl)
        } catch (deleteError) {
          console.warn('Could not delete image from storage:', deleteError)
        }
      }
      
      // Delete offer document
      return await deleteDocument(COLLECTIONS.OFFERS, offerId)
    } catch (error) {
      console.error('Error deleting offer with image:', error)
      throw error
    }
  },

  // Doctor-specific image functions
  async createDoctorWithImage(doctorData, imageFile) {
    try {
      // Upload image first
      const imageData = await this.uploadImage(imageFile, 'doctors')
      
      // Create doctor document with image data
      const doctorWithImage = {
        ...doctorData,
        image: imageData.url,
        imageFileName: imageData.fileName,
        imageSize: imageData.size,
        imageType: imageData.type
      }
      
      return await createDocument(COLLECTIONS.DOCTORS, doctorWithImage)
    } catch (error) {
      console.error('Error creating doctor with image:', error)
      throw error
    }
  },

  async updateDoctorWithImage(doctorId, doctorData, imageFile) {
    try {
      let imageData = null
      
      if (imageFile) {
        // Upload new image
        imageData = await this.uploadImage(imageFile, 'doctors')
        
        // Delete old image if it exists
        if (doctorData.oldImageUrl) {
          try {
            await this.deleteImage(doctorData.oldImageUrl)
          } catch (deleteError) {
            console.warn('Could not delete old image:', deleteError)
          }
        }
      }
      
      // Update doctor document
      const updateData = {
        ...doctorData,
        ...(imageData && {
          image: imageData.url,
          imageFileName: imageData.fileName,
          imageSize: imageData.size,
          imageType: imageData.type
        })
      }
      
      // Remove old image fields from update data
      delete updateData.oldImageUrl
      
      return await updateDocument(COLLECTIONS.DOCTORS, doctorId, updateData)
    } catch (error) {
      console.error('Error updating doctor with image:', error)
      throw error
    }
  },

  async deleteDoctorWithImage(doctorId, imageUrl) {
    try {
      // Delete image from storage
      if (imageUrl) {
        try {
          await this.deleteImage(imageUrl)
        } catch (deleteError) {
          console.warn('Could not delete image from storage:', deleteError)
        }
      }
      
      // Delete doctor document
      return await deleteDocument(COLLECTIONS.DOCTORS, doctorId)
    } catch (error) {
      console.error('Error deleting doctor with image:', error)
      throw error
    }
  },

  // Service-specific image functions
  async createServiceWithImage(serviceData, imageFile) {
    try {
      // Upload image first
      const imageData = await this.uploadImage(imageFile, 'services')
      
      // Create service document with image data
      const serviceWithImage = {
        ...serviceData,
        imageUrl: imageData.url,
        imageFileName: imageData.fileName,
        imageSize: imageData.size,
        imageType: imageData.type
      }
      
      return await createDocument(COLLECTIONS.SERVICES, serviceWithImage)
    } catch (error) {
      console.error('Error creating service with image:', error)
      throw error
    }
  },

  async updateServiceWithImage(serviceId, serviceData, imageFile) {
    try {
      let imageData = null
      
      if (imageFile) {
        // Upload new image
        imageData = await this.uploadImage(imageFile, 'services')
        
        // Delete old image if it exists
        if (serviceData.oldImageUrl) {
          try {
            await this.deleteImage(serviceData.oldImageUrl)
          } catch (deleteError) {
            console.warn('Could not delete old image:', deleteError)
          }
        }
      }
      
      // Update service document
      const updateData = {
        ...serviceData,
        ...(imageData && {
          imageUrl: imageData.url,
          imageFileName: imageData.fileName,
          imageSize: imageData.size,
          imageType: imageData.type
        })
      }
      
      // Remove old image fields from update data
      delete updateData.oldImageUrl
      
      return await updateDocument(COLLECTIONS.SERVICES, serviceId, updateData)
    } catch (error) {
      console.error('Error updating service with image:', error)
      throw error
    }
  },

  async deleteServiceWithImage(serviceId, imageUrl) {
    try {
      // Delete image from storage
      if (imageUrl) {
        try {
          await this.deleteImage(imageUrl)
        } catch (deleteError) {
          console.warn('Could not delete image from storage:', deleteError)
        }
      }
      
      // Delete service document
      return await deleteDocument(COLLECTIONS.SERVICES, serviceId)
    } catch (error) {
      console.error('Error deleting service with image:', error)
      throw error
    }
  }
}

export { COLLECTIONS }
