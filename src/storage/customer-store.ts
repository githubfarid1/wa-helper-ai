import { create } from "zustand"
import { type Customer, type CustomerNote } from "~/types"
import { storage } from "~/services/storage"
import { generateId } from "~/utils"

interface CustomerStore {
  customers: Customer[]
  isLoading: boolean
  selectedCustomerId: string | null

  // Actions
  loadCustomers: () => Promise<void>
  addCustomer: (phone: string, name: string) => Promise<Customer>
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>
  deleteCustomer: (id: string) => Promise<void>
  updateNotes: (id: string, notes: Partial<CustomerNote>) => Promise<void>
  toggleVIP: (id: string) => Promise<void>
  addLabel: (customerId: string, labelId: string) => Promise<void>
  removeLabel: (customerId: string, labelId: string) => Promise<void>
  searchCustomers: (query: string) => Promise<Customer[]>
  selectCustomer: (id: string | null) => void
  getCustomerByPhone: (phone: string) => Customer | undefined
}

export const useCustomerStore = create<CustomerStore>((set, get) => ({
  customers: [],
  isLoading: false,
  selectedCustomerId: null,

  loadCustomers: async () => {
    set({ isLoading: true })
    try {
      const customers = await storage.getCustomers()
      set({ customers, isLoading: false })
    } catch (error) {
      console.error("Failed to load customers:", error)
      set({ isLoading: false })
    }
  },

  addCustomer: async (phone, name) => {
    const now = Date.now()
    const customer: Customer = {
      id: generateId(),
      phone,
      name,
      labels: [],
      notes: { customFields: {} },
      createdAt: now,
      updatedAt: now,
      isVIP: false,
    }
    await storage.saveCustomer(customer)
    set((state) => ({ customers: [...state.customers, customer] }))
    return customer
  },

  updateCustomer: async (id, updates) => {
    const customer = get().customers.find((c) => c.id === id)
    if (!customer) return

    const updated = { ...customer, ...updates, updatedAt: Date.now() }
    await storage.saveCustomer(updated)
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? updated : c)),
    }))
  },

  deleteCustomer: async (id) => {
    await storage.deleteCustomer(id)
    set((state) => ({
      customers: state.customers.filter((c) => c.id !== id),
      selectedCustomerId:
        state.selectedCustomerId === id ? null : state.selectedCustomerId,
    }))
  },

  updateNotes: async (id, notes) => {
    const customer = get().customers.find((c) => c.id === id)
    if (!customer) return

    const updated = {
      ...customer,
      notes: { ...customer.notes, ...notes },
      updatedAt: Date.now(),
    }
    await storage.saveCustomer(updated)
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? updated : c)),
    }))
  },

  toggleVIP: async (id) => {
    const customer = get().customers.find((c) => c.id === id)
    if (!customer) return

    const updated = { ...customer, isVIP: !customer.isVIP, updatedAt: Date.now() }
    await storage.saveCustomer(updated)
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? updated : c)),
    }))
  },

  addLabel: async (customerId, labelId) => {
    const customer = get().customers.find((c) => c.id === customerId)
    if (!customer || customer.labels.includes(labelId)) return

    const updated = {
      ...customer,
      labels: [...customer.labels, labelId],
      updatedAt: Date.now(),
    }
    await storage.saveCustomer(updated)
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === customerId ? updated : c
      ),
    }))
  },

  removeLabel: async (customerId, labelId) => {
    const customer = get().customers.find((c) => c.id === customerId)
    if (!customer) return

    const updated = {
      ...customer,
      labels: customer.labels.filter((l) => l !== labelId),
      updatedAt: Date.now(),
    }
    await storage.saveCustomer(updated)
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === customerId ? updated : c
      ),
    }))
  },

  searchCustomers: async (query) => {
    return storage.searchCustomers(query)
  },

  selectCustomer: (id) => {
    set({ selectedCustomerId: id })
  },

  getCustomerByPhone: (phone) => {
    return get().customers.find((c) => c.phone === phone)
  },
}))
