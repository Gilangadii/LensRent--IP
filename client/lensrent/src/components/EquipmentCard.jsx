import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useEquipmentStore from '../store/useEquipmentStore.js'
import { showErrorToast, showSuccessToast } from '../utils/toast.js'

function EquipmentCard({ equipment }) {
  const navigate = useNavigate()
  const [showRentModal, setShowRentModal] = useState(false)
  const [rentDays, setRentDays] = useState(1)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const paymentPollingRef = useRef(null)
  const paymentRequestRef = useRef(false)
  const paymentConfirmedRef = useRef(false)
  const deleteEquipment = useEquipmentStore((state) => state.deleteEquipment)
  const createMidtransToken = useEquipmentStore((state) => state.createMidtransToken)
  const rentEquipment = useEquipmentStore((state) => state.rentEquipment)
  const returnEquipment = useEquipmentStore((state) => state.returnEquipment)
  const role = localStorage.getItem('role')
  const isRenter = equipment.rentedBy === Number(localStorage.getItem('id'))
  const isAvailable = equipment.status === 'Available'
  const formatRupiah = (amount) => new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)

  function stopPaymentPolling() {
    if (paymentPollingRef.current) {
      window.clearInterval(paymentPollingRef.current)
      paymentPollingRef.current = null
    }
  }

  useEffect(() => () => {
    if (paymentPollingRef.current) {
      window.clearInterval(paymentPollingRef.current)
    }
  }, [])

  async function checkPaymentStatus(silentPending = false) {
    if (paymentConfirmedRef.current || paymentRequestRef.current) return
    paymentRequestRef.current = true

    try {
      const result = await rentEquipment(equipment.id, rentDays, { silentPending })
      if (!result || paymentConfirmedRef.current) return

      paymentConfirmedRef.current = true
      stopPaymentPolling()
      if (window.snap?.hide) window.snap.hide()
      showSuccessToast(`Pembayaran berhasil! ${equipment.name} sudah masuk ke My Rentals.`)
    } catch {
      stopPaymentPolling()
    } finally {
      paymentRequestRef.current = false
    }
  }

  function startPaymentPolling() {
    if (paymentPollingRef.current || paymentConfirmedRef.current) return
    paymentPollingRef.current = window.setInterval(() => {
      checkPaymentStatus(true)
    }, 5000)
  }

  async function handlePayment() {
    setPaymentLoading(true)
    try {
      const { snapToken } = await createMidtransToken(equipment.id, rentDays)
      setShowRentModal(false)

      if (!window.snap) {
        showErrorToast('Midtrans Snap belum siap. Muat ulang halaman lalu coba lagi.')
        return
      }

      window.snap.pay(snapToken, {
        onSuccess: () => checkPaymentStatus(true),
        onPending: () => {
          startPaymentPolling()
        },
        onError: () => {
          stopPaymentPolling()
          showErrorToast('Pembayaran gagal diproses.')
        },
      })
    } catch { return } finally {
      setPaymentLoading(false)
    }
  }

  async function handleReturn() {
    try {
      await returnEquipment(equipment.id)
    } catch { return }
  }

  return (
    <article className="camera-card overflow-hidden border bg-white">
      <div className="relative h-64 bg-gray-100">
        <img
          className="h-full w-full object-cover"
          src={equipment.imgUrl}
          alt={equipment.name}
        />
        <span className="absolute bottom-3 left-3 bg-[#272720] px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[#f6f2e9]">
          {equipment.category}
        </span>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-bold leading-snug text-gray-900">{equipment.name}</h2>
          <span className={`product-status shrink-0 ${isAvailable ? '' : 'is-rented'}`}>
            {equipment.status === 'Available' ? 'Siap disewa' : 'Sedang disewa'}
          </span>
        </div>
        <p className="line-clamp-3 min-h-18 text-sm leading-relaxed text-gray-600">{equipment.description}</p>
        <p className="border-t border-gray-200 pt-4 text-gray-900">
          <span className="text-xl font-bold">{formatRupiah(equipment.pricePerDay)}</span>
          <span className="ml-1 text-sm text-gray-500">/ hari</span>
        </p>

        {role === 'admin' && (
          <div className="space-y-2 pt-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate(`/edit/${equipment.id}`)}
                className="flex-1 border border-blue-600 px-4 py-2 font-medium text-blue-700 hover:bg-blue-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => deleteEquipment(equipment.id)}
                className="flex-1 bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
              >
                Hapus
              </button>
            </div>
            {!isAvailable && (
              <button
                type="button"
                onClick={handleReturn}
                className="w-full bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
              >
                Reset / Kembalikan
              </button>
            )}
          </div>
        )}

        {role === 'customer' && (
          isAvailable ? (
            <button
              type="button"
              onClick={() => setShowRentModal(true)}
              className="w-full bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700"
            >
              Sewa Unit
            </button>
          ) : isRenter ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">Durasi sewa: <strong>{equipment.rentDays} hari</strong></p>
              <button
                type="button"
                onClick={handleReturn}
                className="w-full bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
              >
                Kembalikan Unit
              </button>
            </div>
          ) : (
            <button type="button" disabled className="w-full cursor-not-allowed bg-gray-100 px-4 py-2 text-center font-medium text-gray-500">
              Sedang Disewa
            </button>
          )
        )}
      </div>

      {showRentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`rent-title-${equipment.id}`}
            className="rent-dialog w-full max-w-md p-6 sm:p-8"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id={`rent-title-${equipment.id}`} className="text-xl font-bold text-gray-900">Sewa Unit</h2>
                <p className="mt-1 text-sm text-gray-600">{equipment.name}</p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal sewa"
                onClick={() => setShowRentModal(false)}
                className="px-2 py-1 text-xl leading-none text-gray-500 hover:bg-gray-100"
              >
                &times;
              </button>
            </div>

            <label htmlFor={`rent-days-${equipment.id}`} className="mb-2 block text-sm font-semibold text-gray-700">
              Durasi sewa (hari)
            </label>
            <input
              id={`rent-days-${equipment.id}`}
              type="number"
              min="1"
              step="1"
              value={rentDays}
              onChange={(event) => setRentDays(Math.max(1, Number(event.target.value) || 1))}
              className="w-full border border-gray-300 bg-[#f8f5ef] px-3 py-2.5 outline-blue-600"
            />

            <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-4">
              <span className="text-gray-600">Total pembayaran</span>
              <strong className="text-lg text-blue-700">{formatRupiah(equipment.pricePerDay * rentDays)}</strong>
            </div>

            <button
              type="button"
              disabled={paymentLoading}
              onClick={handlePayment}
              className="mt-5 w-full bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              {paymentLoading ? 'Menyiapkan pembayaran...' : 'Bayar dengan Midtrans'}
            </button>
          </section>
        </div>
      )}
    </article>
  )
}

export default EquipmentCard
