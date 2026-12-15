import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import CartDrawer from '../components/cart/CartDrawer'
import { ScrollToTop } from '../components/ui/ScrollToTop'

export default function Layout() {
  const location = useLocation()
  const isAuthRoute = ['/login', '/registro'].includes(location.pathname)

  return (
    <div className="min-h-screen flex flex-col bg-white overflow-x-hidden">
      <Navbar />
      <main className="flex-1 min-h-0">
        <ScrollToTop />
        <Outlet />
      </main>
      {!isAuthRoute && <Footer />}
      <CartDrawer />
    </div>
  )
}