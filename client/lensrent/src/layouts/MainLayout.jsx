import { Navigate, Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { showErrorToast } from '../utils/toast.js'

function MainLayout() {
  if (!localStorage.getItem('access_token')) {
    showErrorToast('Silakan login terlebih dahulu untuk melanjutkan.')
    return <Navigate to="/login" />
  }

  return (
    <>
      <Navbar />
      <Outlet />
    </>
  )
}

export default MainLayout
