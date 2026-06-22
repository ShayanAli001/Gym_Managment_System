import { useEffect, useState } from 'react'
import '../Css/Trainers.css'
import logo from '../assets/Logo.png'
import { api, getApiAssetUrl } from '../lib/api'

const Trainers = () => {
  const [trainers, setTrainers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadTrainers() {
      try {
        const { data } = await api.get('/api/trainers')
        setTrainers(data.trainers || [])
      } catch {
        setTrainers([])
      } finally {
        setLoading(false)
      }
    }

    loadTrainers()
  }, [])

  return (
    <section className="Trainers-Section">
      <div className="Trainers-Header">
        <span className="Trainers-Eyebrow">MEET THE TEAM</span>
        <h1 className="Trainers-Title">OUR EXPERT TRAINERS</h1>
      </div>

      <div className="Trainers-Grid">
        {loading ? <p>Loading trainers...</p> : null}
        {!loading && !trainers.length ? <p>No trainers available right now.</p> : null}
        {!loading
          ? trainers.map((trainer) => (
              <div className="Trainer-Card" key={trainer._id}>
                <div className="Trainer-Img-Wrap">
                  <img
                    src={getApiAssetUrl(trainer.imageUrl || trainer.img) || logo}
                    alt={trainer.name || 'Trainer'}
                  />
                </div>
                <div className="Trainer-Info">
                  <h3>{trainer.name || 'Trainer Name'}</h3>
                  <span className="Trainer-Role">{trainer.role || 'Trainer'}</span>
                  <span className="Trainer-Exp">{trainer.exp || 'Experience not added'}</span>
                  <p className="Trainer-Specialty">{trainer.specialty || 'Specialty not added'}</p>
                </div>
              </div>
            ))
          : null}
      </div>
    </section>
  )
}

export default Trainers
