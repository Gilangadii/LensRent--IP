import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import EquipmentForm from '../components/EquipmentForm.jsx'
import useEquipmentStore from '../store/useEquipmentStore.js'

function EditEquipmentPage() {
  const role = localStorage.getItem('role')
  const { id } = useParams()
  const navigate = useNavigate()
  const equipmentDetail = useEquipmentStore((state) => state.equipmentDetail)
  const loading = useEquipmentStore((state) => state.loading)
  const error = useEquipmentStore((state) => state.error)
  const fetchEquipmentById = useEquipmentStore((state) => state.fetchEquipmentById)
  const updateEquipment = useEquipmentStore((state) => state.updateEquipment)

  useEffect(() => {
    if (role === 'admin') fetchEquipmentById(id)
  }, [fetchEquipmentById, id, role])

  if (role !== 'admin') {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(payload) {
    await updateEquipment(id, payload)
    navigate('/')
  }

  if (loading && !equipmentDetail) {
    return (
      <main className="flex min-h-64 items-center justify-center" role="status">
        <div className="flex items-center gap-3 text-gray-600">
          <span className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <span className="font-medium">Memuat data unit...</span>
        </div>
      </main>
    )
  }

  if (!equipmentDetail) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <section className="form-shell p-6 text-center sm:p-8">
          <h1 className="text-xl font-bold text-gray-900">Unit tidak ditemukan</h1>
          {error && <p className="mt-2 text-gray-600">{error}</p>}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
          >
            Kembali ke Katalog
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <section className="form-shell p-6 sm:p-8">
        <p className="hero-kicker">Inventory / Edit listing</p>
        <h1 className="mb-2 mt-2 text-3xl font-bold text-gray-900">Edit Unit</h1>
        <p className="mb-6 text-gray-600">Perbarui informasi {equipmentDetail.name}.</p>
        <EquipmentForm
          initialData={equipmentDetail}
          onSubmit={handleSubmit}
          buttonText="Simpan Perubahan"
        />
      </section>
    </main>
  )
}

export default EditEquipmentPage
