import { useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { showErrorToast } from '../utils/toast.js'

const BASE_URL = import.meta.env.VITE_BASE_URL

function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      await axios.post(`${BASE_URL}/register`, form)
      navigate('/login')
    } catch (error) {
      showErrorToast(error.response?.data?.message || 'Registrasi gagal. Periksa koneksi dan data akun.')
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <p className="auth-story-mark">LENSRENT / SEWA KAMERA</p>
        <h1 className="mt-5 text-4xl font-bold leading-tight text-gray-900 sm:text-5xl">
          Siapkan gear untuk momen berikutnya.
        </h1>
        <p className="mt-5 max-w-lg leading-relaxed text-gray-600">
          Buat akun untuk menjelajahi katalog dan mengelola penyewaan perlengkapan fotografi.
        </p>
        <p className="mt-8 border-t border-gray-300 pt-4 text-sm font-medium tracking-wide text-gray-700">
          READY FOR YOUR NEXT FRAME
        </p>
      </section>

      <section className="form-shell w-full p-6 sm:p-8">
        <p className="auth-story-mark">Mulai di sini</p>
        <h2 className="mb-6 mt-2 text-2xl font-bold text-gray-900">Buat akun LensRent</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-semibold text-gray-700">
            Email
            <input className="border border-gray-300 bg-[#f8f5ef] px-3 py-2.5 font-normal outline-blue-600" type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold text-gray-700">
            Password
            <input className="border border-gray-300 bg-[#f8f5ef] px-3 py-2.5 font-normal outline-blue-600" type="password" name="password" value={form.password} onChange={handleChange} required />
          </label>
          <button className="bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700" type="submit">Daftar</button>
        </form>
        <p className="mt-6 border-t border-gray-200 pt-5 text-center text-sm text-gray-600">Sudah punya akun? <Link className="text-blue-600 underline" to="/login">Login</Link></p>
      </section>
    </main>
  )
}

export default RegisterPage
