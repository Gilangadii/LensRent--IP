import { Navigate, useNavigate } from 'react-router-dom'
import EquipmentForm from '../components/EquipmentForm.jsx'
import useEquipmentStore from '../store/useEquipmentStore.js'

function AddEquipmentPage() {
  const navigate = useNavigate()
  const createEquipment = useEquipmentStore((state) => state.createEquipment)

  if (localStorage.getItem('role') !== 'admin') {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(payload) {
    await createEquipment(payload)
    navigate('/')
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <section className="form-shell p-6 sm:p-8">
        <p className="hero-kicker">Inventory / New listing</p>
        <h1 className="mb-2 mt-2 text-3xl font-bold text-gray-900">Tambah Unit</h1>
        <p className="mb-6 text-gray-600">Masukkan informasi unit kamera atau lensa yang akan disewakan.</p>
        <EquipmentForm onSubmit={handleSubmit} buttonText="Tambah Unit" />
      </section>
    </main>
  )
}

export default AddEquipmentPage
