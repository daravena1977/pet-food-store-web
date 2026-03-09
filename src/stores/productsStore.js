import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/firebase'

export const useProductsStore = defineStore('products', () => {
  const products = ref([])
  const loading = ref(false)
  const error = ref(null)
  const selectedCategory = ref('todos')

  const filteredProducts = computed(() => {
    if (selectedCategory.value === 'todos') return products.value
    return products.value.filter((p) =>
      p.category === selectedCategory.value ||
      p.subcategory === selectedCategory.value ||
      (Array.isArray(p.categories) && p.categories.includes(selectedCategory.value))
    )
  })

  const featuredProducts = computed(() => products.value.filter((p) => p.isFeatured))

  async function fetchProducts() {
    loading.value = true
    error.value = null
    try {
      const snap = await getDocs(collection(db, 'products'))
      products.value = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function fetchProduct(id) {
    const docRef = doc(db, 'products', id)
    const snap = await getDoc(docRef)
    if (snap.exists()) return { id: snap.id, ...snap.data() }
    return null
  }

  async function addProduct(productData) {
    const ref = await addDoc(collection(db, 'products'), {
      ...productData,
      createdAt: serverTimestamp(),
    })
    await fetchProducts()
    return ref.id
  }

  async function updateProduct(id, productData) {
    const docRef = doc(db, 'products', id)
    await updateDoc(docRef, productData)
    await fetchProducts()
  }

  async function deleteProduct(id) {
    await deleteDoc(doc(db, 'products', id))
    products.value = products.value.filter((p) => p.id !== id)
  }

  async function updateStock(id, newStock) {
    const docRef = doc(db, 'products', id)
    await updateDoc(docRef, { stock: newStock, inStock: newStock > 0 })
    const product = products.value.find((p) => p.id === id)
    if (product) {
      product.stock = newStock
      product.inStock = newStock > 0
    }
  }

  function setCategory(category) {
    selectedCategory.value = category
  }

  return {
    products,
    loading,
    error,
    selectedCategory,
    filteredProducts,
    featuredProducts,
    fetchProducts,
    fetchProduct,
    addProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    setCategory,
  }
})
