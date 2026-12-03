import { Link, NavLink, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const email = localStorage.getItem('email')
  const role = localStorage.getItem('role')

  function handleLogout() {
    localStorage.clear()
    navigate('/login')
  }

  return (
    <nav className="site-nav border-b px-4 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 py-4">
        <div className="flex items-center gap-7">
          <Link to="/" className="font-serif text-2xl font-bold tracking-tight text-white">LensRent<span className="text-[#c8aa75]">.</span></Link>
          <div className="flex items-center gap-5">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `border-b-2 py-2 text-sm font-medium ${isActive ? 'border-[#c8aa75] text-[#e4c992]' : 'border-transparent text-[#d8d2c5] hover:text-white'}`}
            >
              Home
            </NavLink>
            <NavLink
              to="/rentals"
              className={({ isActive }) => `border-b-2 py-2 text-sm font-medium ${isActive ? 'border-[#c8aa75] text-[#e4c992]' : 'border-transparent text-[#d8d2c5] hover:text-white'}`}
            >
              My Rentals
            </NavLink>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <span className="hidden text-sm text-[#d8d2c5] sm:inline">{email} <span className="text-[#a69b86]">/ {role}</span></span>
          {role === 'admin' && (
            <Link to="/add" className="bg-[#a5824c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8b6b3e]">
              + Tambah Unit
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="border border-[#6b675b] px-4 py-2 text-sm font-medium text-[#f6f2e9] hover:border-[#c8aa75] hover:text-[#e4c992]"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
