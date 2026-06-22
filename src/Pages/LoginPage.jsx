import { useState } from 'react'
import loginImage from '../assets/Login Singup.jpg'
import '../Css/LoginPage.css'
import { api, getApiErrorMessage } from '../lib/api'

function LoginPage({ mode = 'customer', onSignup, onBack, onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const isAdminPortal = mode === 'admin'

  const title = isAdminPortal ? 'Admin Login' : 'Customer Login'

  const subtitle = isAdminPortal
    ? 'Login to manage gym operations and member records.'
    : 'Access your membership, training plans, and class updates in seconds.'

  const handleAdminLogin = async () => {
    try {
      setLoading(true)
      const { data } = await api.post('/api/admin/login', { email, password })
      onSuccess?.(data.user)
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Server connection failed.'))
    } finally {
      setLoading(false)
    }
  }

  const handleCustomerLogin = () => {
    return api.post('/api/member/login', { email, password })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (!email || !password) {
      setMessage('Please enter your email and password.')
      return
    }

    if (isAdminPortal) {
      await handleAdminLogin()
      return
    }

    try {
      setLoading(true)
      const { data } = await handleCustomerLogin()
      onSuccess?.(data.user)
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Server connection failed.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="LoginPageShell">
      <header className="LoginTopBar">
        <button type="button" className="GhostButton" onClick={onBack}>
          Back To Home
        </button>

        <div className="LoginBrandCopy">
          <span className="LoginKicker">Shayan Fitness Club</span>
          <h1>Member Access Portal</h1>
        </div>
      </header>

      <section className="LoginLayout">
        <div className="LoginShowcase">
          <img src={loginImage} alt="Shayan Fitness Club training session" />

          <div className="LoginShowcaseOverlay">
            <span className="LoginKicker">
              {isAdminPortal ? 'Admin Access' : 'Train With Purpose'}
            </span>

            <h2>
              {isAdminPortal
                ? 'Manage members, trainers, attendance, and memberships from one place.'
                : 'Customer portal designed for members who want fast access to plans and progress.'}
            </h2>

            <p>
              {isAdminPortal
                ? 'A clean dashboard experience for gym staff and management.'
                : 'This login screen matches your fitness website colors and keeps member access simple and clean.'}
            </p>

            <div className="LoginHighlights">
              {isAdminPortal ? (
                <>
                  <span>Member Records</span>
                  <span>Trainer Management</span>
                  <span>Gym Operations</span>
                </>
              ) : (
                <>
                  <span>Member Access</span>
                  <span>Fitness Theme</span>
                  <span>Fast Login</span>
                </>
              )}
            </div>
          </div>
        </div>

        <form className="LoginCard" onSubmit={handleSubmit}>
          <span className="LoginKicker">Secure Access</span>

          <h2>{title}</h2>

          <p className="LoginSubtitle">{subtitle}</p>

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder={isAdminPortal ? 'admin@shayanfitnessclub.com' : 'member@email.com'}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <div className="LoginMetaRow">
            <label className="RememberCheck">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <button type="button" className="InlineTextButton">
              Forgot password?
            </button>
          </div>

          <button type="submit" className="PrimaryLoginButton" disabled={loading}>
            {loading ? 'Please wait...' : 'Login'}
          </button>

          {message ? <p className="LoginMessage">{message}</p> : null}

          {!isAdminPortal ? (
            <div className="LoginFooterLinks">
              <span>New customer?</span>

              <button
                type="button"
                className="InlineTextButton"
                onClick={onSignup}
              >
                Create Membership Account
              </button>
            </div>
          ) : null}
        </form>
      </section>
    </div>
  )
}

export default LoginPage
