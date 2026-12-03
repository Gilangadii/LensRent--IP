import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const categories = ['Camera', 'Lens', 'Drone', 'Lighting']

function EquipmentForm({ initialData, onSubmit, buttonText }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    category: 'Camera',
    description: '',
    pricePerDay: '',
    imgUrl: '',
  })
  const [formError, setFormError] = useState('')
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        category: initialData.category || 'Camera',
        description: initialData.description || '',
        pricePerDay: initialData.pricePerDay ?? '',
        imgUrl: initialData.imgUrl || '',
      })
    }
  }, [initialData])

  useEffect(() => {
    setShowPreview(/^https?:\/\//i.test(form.imgUrl))
  }, [form.imgUrl])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    try {
      await onSubmit({ ...form, pricePerDay: Number(form.pricePerDay) })
    } catch (error) {
      setFormError(error.response?.data?.message || 'Gagal menyimpan unit. Periksa kembali data yang dimasukkan.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-semibold text-gray-700">Nama Unit</label>
        <input
          id="name"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-blue-600"
          placeholder="Contoh: Canon EOS R6"
        />
      </div>

      <div>
        <label htmlFor="category" className="mb-1 block text-sm font-semibold text-gray-700">Kategori</label>
        <select
          id="category"
          name="category"
          value={form.category}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-blue-600"
        >
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-semibold text-gray-700">Deskripsi</label>
        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          required
          rows="4"
          className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 outline-blue-600"
          placeholder="Jelaskan kondisi dan fitur unit"
        />
      </div>

      <div>
        <label htmlFor="pricePerDay" className="mb-1 block text-sm font-semibold text-gray-700">Harga per Hari (Rp)</label>
        <input
          id="pricePerDay"
          name="pricePerDay"
          type="number"
          value={form.pricePerDay}
          onChange={handleChange}
          min="1000"
          step="1"
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-blue-600"
          placeholder="250000"
        />
      </div>

      <div>
        <label htmlFor="imgUrl" className="mb-1 block text-sm font-semibold text-gray-700">URL Gambar</label>
        <input
          id="imgUrl"
          name="imgUrl"
          type="url"
          value={form.imgUrl}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-blue-600"
          placeholder="https://example.com/kamera.jpg"
        />
        {showPreview && (
          <div className="mt-3 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            <img
              src={form.imgUrl}
              alt="Preview unit"
              onError={() => setShowPreview(false)}
              className="max-h-64 w-full object-contain"
            />
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
        >
          Batal / Kembali
        </button>
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
        >
          {buttonText}
        </button>
      </div>
    </form>
  )
}

export default EquipmentForm
