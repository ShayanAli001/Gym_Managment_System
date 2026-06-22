import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import '../Css/index.css'

import HomePage from './HomePage'
import JoinUs from './JoinUs'
import Plans from './Plans'
import AboutUs from './AboutUs'
import Trainers from './Trainers'
import Footer from './Footer'
import LoginPage from './LoginPage'
import Signup from './Signup'
import CustomerDashboard from './CustomerDashboard'
import AdminDashboard from './AdminDashboard'

function HomeLayout({ onNavigate }) {
  const location = useLocation()

  useEffect(() => {
    const target = location.state?.scrollTo

    if (target) {
      setTimeout(() => {
        document.getElementById(target)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 100)
    }
  }, [location.state])

  return (
    <div>
      <HomePage onNavigate={onNavigate} />

      <div id="join">
        <JoinUs onNavigate={onNavigate} />
      </div>

      <div id="plans">
        <Plans onNavigate={onNavigate} />
      </div>

      <div id="about">
        <AboutUs />
      </div>

      <div id="trainers">
        <Trainers />
      </div>

      <Footer onNavigate={onNavigate} />
    </div>
  )
}

function App() {
  const navigate = useNavigate()
  const location = useLocation()

  const [sessionUser, setSessionUser] = useState(null)

  function handleUserLogin(user, role) {
    const loggedInUser = {
      ...user,
      role: role,
    }

    setSessionUser(loggedInUser)

    if (role === 'admin') {
      navigate('/admin-dashboard')
    } else {
      navigate('/customer-dashboard')
    }
  }

  function handleLogout() {
    const role = sessionUser?.role

    setSessionUser(null)

    if (role === 'admin') {
      navigate('/admin-login')
    } else {
      navigate('/')
    }
  }

  function handleNavigate(target) {
    if (target === 'home') {
      navigate('/')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (target === 'login') {
      navigate('/login')
      return
    }

    if (target === 'signup') {
      navigate('/signup')
      return
    }

    if (location.pathname !== '/') {
      navigate('/', {
        state: {
          scrollTo: target,
        },
      })
      return
    }

    document.getElementById(target)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  return (
    <Routes>
      <Route path="/" element={<HomeLayout onNavigate={handleNavigate} />} />

      <Route
        path="/login"
        element={
          <LoginPage
            mode="customer"
            onBack={() => navigate('/')}
            onSignup={() => navigate('/signup')}
            onSuccess={(user) => handleUserLogin(user, 'customer')}
          />
        }
      />

      <Route
        path="/signup"
        element={
          <Signup
            onBack={() => navigate('/login')}
            onHome={() => navigate('/')}
          />
        }
      />

      <Route
        path="/admin-login"
        element={
          <LoginPage
            mode="admin"
            onBack={() => navigate('/')}
            onSuccess={(user) => handleUserLogin(user, 'admin')}
          />
        }
      />

      <Route
        path="/customer-dashboard"
        element={
          sessionUser?.role === 'customer' ? (
            <CustomerDashboard user={sessionUser} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/admin-dashboard"
        element={
          sessionUser?.role === 'admin' ? (
            <AdminDashboard user={sessionUser} onLogout={handleLogout} />
          ) : (
            <Navigate to="/admin-login" replace />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App