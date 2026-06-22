import { useEffect, useState } from 'react'
import '../Css/Plans.css'
import { api } from '../lib/api'

const Plans = ({ onNavigate }) => {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadPackages() {
      try {
        const { data } = await api.get('/api/packages')
        setPlans(data.packages || [])
      } catch {
        setPlans([])
      } finally {
        setLoading(false)
      }
    }

    loadPackages()
  }, [])

  return (
    <section className="Plans-Section">
      <div className="Plans-Header">
        <span className="Plans-Eyebrow">OUR PLANS</span>
        <h1 className="Plans-Title">MEMBERSHIP PACKAGES FOR EVERY GOAL</h1>
      </div>

      <div className="Plans-Grid">
        {loading ? <p>Loading packages...</p> : null}
        {!loading && !plans.length ? <p>No packages available right now.</p> : null}
        {!loading
          ? plans.map((plan) => (
              <div className="Plan-Card" key={plan._id}>
                <h3>{plan.name}</h3>
                <h2>{plan.price}</h2>
                <p>{plan.detail}</p>
                <button onClick={() => onNavigate?.('signup')}>Select Plan</button>
              </div>
            ))
          : null}
      </div>
    </section>
  )
}

export default Plans
