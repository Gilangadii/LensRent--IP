import { useEffect } from 'react'
import EquipmentCard from '../components/EquipmentCard.jsx'
import useEquipmentStore from '../store/useEquipmentStore.js'

function MyRentalsPage() {
  const equipments = useEquipmentStore((state) => state.equipments)
  const loading = useEquipmentStore((state) => state.loading)
  const fetchEquipments = useEquipmentStore((state) => state.fetchEquipments)
  const userId = Number(localStorage.getItem('id'))
  const myRentals = equipments.filter((equipment) => equipment.rentedBy === userId)

  useEffect(() => {
    fetchEquipments()
  }, [fetchEquipments])

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="editorial-banner mb-12 px-6 py-8 sm:px-10">
        <p className="hero-kicker">AKUN SAYA / PENYEWAAN AKTIF</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">My Rentals</h1>
        <p className="mt-3 max-w-xl text-[#d8d2c5]">Unit yang sedang kamu sewa, siap menemani cerita berikutnya.</p>
      </section>

      {loading ? (
        <div className="flex min-h-56 items-center justify-center" role="status">
          <div className="flex items-center gap-3 text-gray-600">
            <span className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <span className="font-medium">Memuat penyewaan...</span>
          </div>
        </div>
      ) : myRentals.length === 0 ? (
        <div className="border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-gray-800">Belum ada unit yang kamu sewa</h2>
          <p className="mt-2 text-gray-500">Unit yang sedang kamu sewa akan tampil di halaman ini.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {myRentals.map((equipment) => (
            <EquipmentCard key={equipment.id} equipment={equipment} />
          ))}
        </section>
      )}
    </main>
  )
}

export default MyRentalsPage
