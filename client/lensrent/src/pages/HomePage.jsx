import { useEffect, useState } from 'react'
import EquipmentCard from '../components/EquipmentCard.jsx'
import useEquipmentStore from '../store/useEquipmentStore.js'

const categories = ['All', 'Camera', 'Lens', 'Drone', 'Lighting']
const statuses = ['All', 'Available', 'Rented']

function HomePage() {
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')
  const [prompt, setPrompt] = useState('')
  const equipments = useEquipmentStore((state) => state.equipments)
  const loading = useEquipmentStore((state) => state.loading)
  const fetchEquipments = useEquipmentStore((state) => state.fetchEquipments)
  const aiRecommendation = useEquipmentStore((state) => state.aiRecommendation)
  const aiLoading = useEquipmentStore((state) => state.aiLoading)
  const askGeminiAI = useEquipmentStore((state) => state.askGeminiAI)
  const clearAIRecommendation = useEquipmentStore((state) => state.clearAIRecommendation)

  useEffect(() => {
    const filters = {}
    if (category !== 'All') filters.category = category
    if (status !== 'All') filters.status = status
    fetchEquipments(filters)
  }, [category, status, fetchEquipments])

  async function handleAskAI(event) {
    event.preventDefault()
    try {
      await askGeminiAI(prompt)
    } catch { return }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="home-hero mb-14">
        <div className="home-hero-copy">
          <p className="hero-kicker">LENSRENT / SEWA KAMERA &amp; LENSA</p>
          <h1 className="mt-5 max-w-xl text-4xl font-bold leading-tight sm:text-5xl">
            Pilih alatnya. Fokus ke momennya.
          </h1>
          <p className="mt-5 max-w-lg leading-relaxed text-[#d8d2c5]">
            Sewa kamera, lensa, dan perlengkapan foto untuk proyek atau perjalanan berikutnya.
          </p>
          <a href="#catalog" className="mt-8 inline-flex items-center gap-3 border-b border-[#c8aa75] pb-2 text-sm font-semibold text-[#e4c992] hover:text-white">
            Lihat perlengkapan <span aria-hidden="true">↘</span>
          </a>
        </div>
        <figure className="home-hero-art">
          <svg className="camera-illustration" viewBox="0 0 480 360" role="img" aria-label="Ilustrasi kamera klasik">
            <defs>
              <linearGradient id="cameraBody" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#5d5d52" />
                <stop offset="1" stopColor="#30312c" />
              </linearGradient>
              <radialGradient id="cameraLens" cx="42%" cy="35%" r="70%">
                <stop offset="0" stopColor="#9caa9d" />
                <stop offset="0.35" stopColor="#45564f" />
                <stop offset="0.72" stopColor="#202522" />
                <stop offset="1" stopColor="#101210" />
              </radialGradient>
            </defs>
            <ellipse cx="242" cy="300" rx="168" ry="19" fill="#11120f" opacity="0.42" />
            <rect x="64" y="115" width="352" height="184" rx="18" fill="url(#cameraBody)" stroke="#b69a68" strokeWidth="3" />
            <path d="M145 115 166 82h104l24 33" fill="#41423a" stroke="#b69a68" strokeWidth="3" strokeLinejoin="round" />
            <rect x="104" y="143" width="50" height="31" rx="5" fill="#1b1d1a" stroke="#85806f" strokeWidth="2" />
            <rect x="112" y="149" width="34" height="19" rx="3" fill="#829187" opacity="0.8" />
            <circle cx="354" cy="147" r="11" fill="#b69a68" />
            <circle cx="386" cy="147" r="6" fill="#a84f3e" />
            <rect x="181" y="93" width="44" height="22" rx="5" fill="#282a25" stroke="#8d846f" strokeWidth="2" />
            <circle cx="240" cy="207" r="91" fill="#252722" stroke="#c5a66f" strokeWidth="5" />
            <circle cx="240" cy="207" r="76" fill="#40443d" stroke="#111310" strokeWidth="5" />
            <circle cx="240" cy="207" r="62" fill="url(#cameraLens)" stroke="#8c8a7d" strokeWidth="3" />
            <circle cx="240" cy="207" r="38" fill="none" stroke="#bcc4b3" strokeWidth="2" opacity="0.55" />
            <circle cx="240" cy="207" r="16" fill="#141815" stroke="#8d9b8c" strokeWidth="2" />
            <path d="M220 181c9-12 23-16 35-12" fill="none" stroke="#f2e7cb" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
            <text x="240" y="282" textAnchor="middle" fill="#ded4bd" fontSize="11" fontFamily="Arial, sans-serif" letterSpacing="3">LENSRENT</text>
          </svg>
          <figcaption className="hero-caption">Perlengkapan pilihan untuk setiap cerita.</figcaption>
        </figure>
      </section>

      <section className="ai-consult mb-14">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#d5c3a1] font-serif text-sm font-bold text-[#80643c]">AI</span>
          <div>
            <p className="hero-kicker">Gemini gear assistant</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">Butuh saran perlengkapan?</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-gray-600">Ceritakan rencana pemotretan dan anggaran harianmu. Kami bantu pilihkan perlengkapan yang sesuai.</p>
          </div>
        </div>

        <form onSubmit={handleAskAI} className="mt-6">
          <label htmlFor="gear-prompt" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-600">
            Kebutuhan pemotretan
          </label>
          <textarea
            id="gear-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Contoh: Kamera dan lensa untuk wedding outdoor, anggaran Rp400 ribu per hari."
            required
          />
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">Sebutkan jenis pemotretan, kondisi, dan kisaran budget.</p>
            <button
              type="submit"
              disabled={aiLoading || !prompt.trim()}
              className="self-start bg-[#967849] px-6 py-3 font-semibold text-white hover:bg-[#80643c] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              {aiLoading ? 'Mencari rekomendasi...' : 'Tanya AI'}
            </button>
          </div>
        </form>

        {aiRecommendation && (
          <div className="ai-consult-result mt-6">
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-bold text-gray-900">Rekomendasi untukmu</h3>
              <button
                type="button"
                onClick={clearAIRecommendation}
                className="text-sm font-medium text-gray-500 hover:text-gray-900"
                aria-label="Tutup rekomendasi"
              >
                Tutup
              </button>
            </div>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-gray-700">{aiRecommendation}</p>
          </div>
        )}
      </section>

      <section id="catalog" className="mb-6 flex flex-col gap-5 border-b border-gray-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="hero-kicker">Katalog LensRent</p>
          <h2 className="mt-1 text-3xl font-bold text-gray-900">Pilih perlengkapan</h2>
          <p className="mt-2 text-sm text-gray-600">Cari kamera, lensa, atau perlengkapan yang kamu butuhkan.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div>
            <label htmlFor="category-filter" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Kategori
            </label>
            <select
              id="category-filter"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="min-w-44 border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-blue-600"
            >
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="status-filter" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-600">
              Status
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="min-w-44 border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-blue-600"
            >
              {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex min-h-56 items-center justify-center" role="status">
          <div className="flex items-center gap-3 text-gray-600">
            <span className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <span className="font-medium">Memuat katalog...</span>
          </div>
        </div>
      ) : equipments.length === 0 ? (
        <div className="border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-gray-800">Unit tidak ditemukan</h2>
          <p className="mt-2 text-gray-500">Coba ubah filter kategori atau status.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {equipments.map((equipment) => (
            <EquipmentCard key={equipment.id} equipment={equipment} />
          ))}
        </section>
      )}
    </main>
  )
}

export default HomePage
