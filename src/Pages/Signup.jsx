import { useEffect, useState } from 'react'
import loginImage from '../assets/Login Singup.jpg'
import '../Css/Signup.css'
import { api, getApiErrorMessage } from '../lib/api'

function Signup({ onBack, onHome }) {
  const [formData, setFormData] = useState({
    fullName: '',
    fatherName: '',
    dob: '',
    email: '',
    password: '',
    gender: '',
    plan: '',
  })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [packages, setPackages] = useState([])

  useEffect(() => {
    async function loadPackages() {
      try {
        const { data } = await api.get('/api/packages')
        setPackages(data.packages || [])
      } catch {
        setPackages([])
      }
    }

    loadPackages()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    try {
      setLoading(true)
      await api.post('/api/new-members', formData)
      window.alert('We will contact you shortly.')
      setFormData({
        fullName: '',
        fatherName: '',
        dob: '',
        email: '',
        password: '',
        gender: '',
        plan: '',
      })
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to connect to the backend server.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="Page">
      <div className="AuthNavbar">
        <button type="button" className="AuthNavButton" onClick={onHome}>
          Home
        </button>
        <div>
          <span className="AuthKicker">Shayan Fitness Club</span>
          <h2>Create Your Membership</h2>
        </div>
        <button type="button" className="AuthNavButton" onClick={onBack}>
          Back To Login
        </button>
      </div>

      <div className="SignUpContent">
        <img src={loginImage} alt="Gym member registration" />
        <form className="SignupForm" onSubmit={handleSubmit}>
          <table>
            <tbody>
              <tr>
                <td><label htmlFor="fullName">Full Name:</label></td>
                <td><input type="text" id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} /></td>
              </tr>
              <tr>
                <td><label htmlFor="fatherName">Father's Name:</label></td>
                <td><input type="text" id="fatherName" name="fatherName" value={formData.fatherName} onChange={handleChange} /></td>
              </tr>
              <tr>
                <td><label htmlFor="dob">Date of Birth:</label></td>
                <td><input type="date" id="dob" name="dob" value={formData.dob} onChange={handleChange} /></td>
              </tr>
              <tr>
                <td><label htmlFor="email">Email:</label></td>
                <td><input type="email" id="email" name="email" value={formData.email} onChange={handleChange} /></td>
              </tr>
              <tr>
                <td><label htmlFor="password">Password:</label></td>
                <td><input type="password" id="password" name="password" value={formData.password} onChange={handleChange} /></td>
              </tr>
              <tr>
                <td><label>Gender:</label></td>
                <td className="InlineOptions">
                  <label><input type="radio" name="gender" value="male" checked={formData.gender === 'male'} onChange={handleChange} /> Male</label>
                  <label><input type="radio" name="gender" value="female" checked={formData.gender === 'female'} onChange={handleChange} /> Female</label>
                </td>
              </tr>
              <tr>
                <td><label htmlFor="plan">Membership Plan:</label></td>
                <td>
                  <select id="plan" name="plan" value={formData.plan} onChange={handleChange}>
                    <option value="">---Select---</option>
                    {packages.map((packageItem) => (
                      <option key={packageItem._id} value={packageItem.name}>
                        {packageItem.name} - {packageItem.price}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
              <tr className="SubmitRow">
                <td className="SubmitCell" colSpan="2">
                  <button type="submit">{loading ? 'Submitting...' : 'Submit Membership Form'}</button>
                </td>
              </tr>
            </tbody>
          </table>
          {message ? <p className="SignupNotice">{message}</p> : null}
        </form>
      </div>
    </div>
  )
}

export default Signup
