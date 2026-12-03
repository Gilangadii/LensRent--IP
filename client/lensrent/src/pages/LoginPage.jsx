import { useState } from 'react'
import axios from 'axios'
import { GoogleLogin } from '@react-oauth/google'
import { Link, useNavigate } from 'react-router-dom'
import { showErrorToast } from '../utils/toast.js'

const BASE_URL = import.meta.env.VITE_BASE_URL

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  function saveUser(user) {
    localStorage.setItem('access_token', user.access_token)
    localStorage.setItem('id', user.id)
    localStorage.setItem('email', user.email)
    localStorage.setItem('role', user.role)
    navigate('/')
  }

  async function handleLogin(event) {
    event.preventDefault()
    try {
      const { data } = await axios.post(`${BASE_URL}/login`, { email, password })
      saveUser(data)
    } catch (error) {
      showErrorToast(error.response?.data?.message || 'Login gagal. Periksa koneksi dan data akun.')
    }
  }

  async function googleLogin(credentialResponse) {
    try {
      const { data } = await axios.post(`${BASE_URL}/google-login`, {
        googleToken: credentialResponse.credential,
      })
      saveUser(data)
    } catch (error) {
      showErrorToast(error.response?.data?.message || 'Login dengan Google gagal.')
    }
  }

  function emailOnChange(event) {
    setEmail(event.target.value)
  }

  function passwordOnChange(event) {
    setPassword(event.target.value)
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <p className="auth-story-mark">LENSRENT / SEWA KAMERA</p>
        <h1 className="mt-5 text-4xl font-bold leading-tight text-gray-900 sm:text-5xl">
          Kamera yang tepat. Cerita yang lebih dekat.
        </h1>
        <p className="mt-5 max-w-lg leading-relaxed text-gray-600">
          Temukan kamera dan lensa pilihan untuk pekerjaan, perjalanan, atau momen yang ingin kamu simpan.
        </p>
        <p className="mt-8 border-t border-gray-300 pt-4 text-sm font-medium tracking-wide text-gray-700">
          KAMERA <span className="mx-2 text-amber-600">/</span> LENSA <span className="mx-2 text-amber-600">/</span> LIGHTING
        </p>
      </section>

      <section className="form-shell w-full p-6 sm:p-8">
        <p className="auth-story-mark">Selamat datang kembali</p>
        <h2 className="mb-6 mt-2 text-2xl font-bold text-gray-900">Masuk ke akunmu</h2>

        <form className="space-y-4" onSubmit={handleLogin}>
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Masukkan email"
              className="w-full border border-gray-300 bg-[#f8f5ef] px-3 py-2.5 outline-blue-600"
              value={email}
              onChange={emailOnChange}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Masukkan password"
              className="w-full border border-gray-300 bg-[#f8f5ef] px-3 py-2.5 outline-blue-600"
              value={password}
              onChange={passwordOnChange}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Login
          </button>
          <div className="my-2 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
            <span className="h-px flex-1 bg-gray-200" />
            atau
            <span className="h-px flex-1 bg-gray-200" />
          </div>
          <div className="flex items-center justify-center">
            <GoogleLogin
              onSuccess={googleLogin}
              onError={() => showErrorToast('Login dengan Google gagal.')}
            />
          </div>
        </form>

        <p className="mt-6 border-t border-gray-200 pt-5 text-center text-sm text-gray-600">
          Belum punya akun?{' '}
          <Link className="text-blue-600 underline" to="/register">Daftar</Link>
        </p>
      </section>
    </main>
  )
}
