import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import MainLayout from './layouts/MainLayout.jsx'
import AddEquipmentPage from './pages/AddEquipmentPage.jsx'
import EditEquipmentPage from './pages/EditEquipmentPage.jsx'
import MyRentalsPage from './pages/MyRentalsPage.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/add" element={<AddEquipmentPage />} />
        <Route path="/edit/:id" element={<EditEquipmentPage />} />
        <Route path="/rentals" element={<MyRentalsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
