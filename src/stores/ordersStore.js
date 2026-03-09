import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
} from 'firebase/firestore'
import { db } from '@/firebase'

export const ORDER_STATUSES = [
  { value: 'OrderStatus.pending', label: 'Pendiente', color: 'orange' },
  { value: 'OrderStatus.processing', label: 'En proceso', color: 'blue' },
  { value: 'OrderStatus.shipped', label: 'Enviado', color: 'purple' },
  { value: 'OrderStatus.delivered', label: 'Entregado', color: 'green' },
  { value: 'OrderStatus.cancelled', label: 'Cancelado', color: 'red' },
]

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref([])
  const loading = ref(false)
  const error = ref(null)

  function statusLabel(status) {
    return ORDER_STATUSES.find((s) => s.value === status)?.label ?? status
  }

  function statusColor(status) {
    return ORDER_STATUSES.find((s) => s.value === status)?.color ?? 'grey'
  }

  async function fetchOrders() {
    loading.value = true
    error.value = null
    try {
      const snap = await getDocs(
        query(collection(db, 'orders'), orderBy('orderDate', 'desc')),
      )
      orders.value = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function fetchOrder(id) {
    const snap = await getDoc(doc(db, 'orders', id))
    if (snap.exists()) return { id: snap.id, ...snap.data() }
    return null
  }

  async function searchOrders(field, value) {
    const q = query(collection(db, 'orders'), where(field, '==', value))
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  }

  async function placeOrder(orderData) {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      orderDate: new Date().toISOString(),
      status: 'OrderStatus.pending',
    })
    return docRef.id
  }

  async function updateOrderStatus(id, status) {
    await updateDoc(doc(db, 'orders', id), { status })
    const order = orders.value.find((o) => o.id === id)
    if (order) order.status = status
  }

  return {
    orders,
    loading,
    error,
    fetchOrders,
    fetchOrder,
    searchOrders,
    placeOrder,
    updateOrderStatus,
    statusLabel,
    statusColor,
  }
})
