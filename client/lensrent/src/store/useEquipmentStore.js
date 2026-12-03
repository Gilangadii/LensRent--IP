import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import axios from 'axios'
import { showErrorToast } from '../utils/toast.js'

const BASE_URL = import.meta.env.VITE_BASE_URL

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || (error instanceof Error ? error.message : fallback)
}

const useEquipmentStore = create(
  devtools((set, get) => ({
    equipments: [],
    equipmentDetail: null,
    loading: false,
    error: '',
    aiRecommendation: '',
    aiLoading: false,

    fetchEquipments: async (filters = {}) => {
      set({ loading: true, error: '' }, false, 'equipments/fetchPending')
      try {
        const { data } = await axios.get(`${BASE_URL}/equipments`, {
          params: filters,
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        set({ equipments: data, loading: false }, false, 'equipments/fetchSuccess')
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal mengambil katalog unit.')
        set({ error: message, loading: false }, false, 'equipments/fetchFailed')
        showErrorToast(message)
      }
    },

    fetchEquipmentById: async (id) => {
      set({ loading: true, error: '', equipmentDetail: null }, false, 'equipment/fetchByIdPending')
      try {
        const { data } = await axios.get(`${BASE_URL}/equipments/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        set({ equipmentDetail: data, loading: false }, false, 'equipment/fetchByIdSuccess')
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal mengambil detail unit.')
        set({ error: message, loading: false }, false, 'equipment/fetchByIdFailed')
        showErrorToast(message)
      }
    },

    deleteEquipment: async (id) => {
      set({ loading: true, error: '' }, false, 'equipment/deletePending')
      try {
        await axios.delete(`${BASE_URL}/equipments/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        set((state) => ({
          equipments: state.equipments.filter((equipment) => equipment.id !== id),
          equipmentDetail: state.equipmentDetail?.id === id ? null : state.equipmentDetail,
          loading: false,
        }), false, 'equipment/deleteSuccess')
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal menghapus unit.')
        set({ error: message, loading: false }, false, 'equipment/deleteFailed')
        showErrorToast(message)
      }
    },

    createEquipment: async (payload) => {
      set({ loading: true, error: '' }, false, 'equipment/createPending')
      try {
        const { data } = await axios.post(`${BASE_URL}/equipments`, payload, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        set((state) => ({
          equipments: [...state.equipments, data],
          loading: false,
        }), false, 'equipment/createSuccess')
        return data
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal menambahkan unit.')
        set({ error: message, loading: false }, false, 'equipment/createFailed')
        showErrorToast(message)
        throw error
      }
    },

    updateEquipment: async (id, payload) => {
      set({ loading: true, error: '' }, false, 'equipment/updatePending')
      try {
        const { data } = await axios.put(`${BASE_URL}/equipments/${id}`, payload, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        set((state) => ({
          equipments: state.equipments.map((equipment) => String(equipment.id) === String(id) ? data : equipment),
          equipmentDetail: String(state.equipmentDetail?.id) === String(id) ? data : state.equipmentDetail,
          loading: false,
        }), false, 'equipment/updateSuccess')
        return data
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal memperbarui unit.')
        set({ error: message, loading: false }, false, 'equipment/updateFailed')
        showErrorToast(message)
        throw error
      }
    },

    askGeminiAI: async (prompt) => {
      set({ aiLoading: true, error: '' }, false, 'ai/recommendPending')
      try {
        const { data } = await axios.post(`${BASE_URL}/equipments/ai/recommend`, { prompt }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        set({ aiRecommendation: data.recommendation, aiLoading: false }, false, 'ai/recommendSuccess')
        return data.recommendation
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal mendapatkan rekomendasi AI.')
        set({ error: message, aiLoading: false }, false, 'ai/recommendFailed')
        showErrorToast(message)
        throw error
      }
    },

    clearAIRecommendation: () => set({ aiRecommendation: '' }, false, 'ai/clearRecommendation'),

    createMidtransToken: async (id, rentDays) => {
      try {
        const { data } = await axios.post(`${BASE_URL}/equipments/${id}/midtrans-token`, { rentDays }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        return { snapToken: data.snapToken, orderId: data.orderId }
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal membuat transaksi pembayaran.')
        set({ error: message }, false, 'payment/createTokenFailed')
        showErrorToast(message)
        throw error
      }
    },

    rentEquipment: async (id, rentDays, { silentPending = false } = {}) => {
      set({ loading: true, error: '' }, false, 'equipment/rentPending')
      try {
        const { data } = await axios.patch(`${BASE_URL}/equipments/${id}/rent`, { rentDays }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        await get().fetchEquipments()
        set({ equipmentDetail: data.data, loading: false }, false, 'equipment/rentSuccess')
        return data
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal menyewa unit.')
        if (silentPending && message === 'Payment has not been completed') {
          set({ loading: false }, false, 'equipment/rentPaymentPending')
          return null
        }
        set({ error: message, loading: false }, false, 'equipment/rentFailed')
        showErrorToast(message)
        throw error
      }
    },

    returnEquipment: async (id) => {
      set({ loading: true, error: '' }, false, 'equipment/returnPending')
      try {
        const { data } = await axios.patch(`${BASE_URL}/equipments/${id}/return`, {}, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
        await get().fetchEquipments()
        set({ equipmentDetail: data.data, loading: false }, false, 'equipment/returnSuccess')
        return data
      } catch (error) {
        const message = getErrorMessage(error, 'Gagal mengembalikan unit.')
        set({ error: message, loading: false }, false, 'equipment/returnFailed')
        showErrorToast(message)
        throw error
      }
    },
  })),
)

export default useEquipmentStore
