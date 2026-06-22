import React from 'react'
import '../Css/Footer.css'

const Footer = ({ onNavigate }) => {
  return (
    <footer className="Site-Footer">
      <div className="Footer-Inner">
        <div className="Footer-Brand">
          <span className="Footer-Eyebrow">Shayan Fitness Club</span>
          <h2>Train Hard. Recover Better. Stay Consistent.</h2>
          <p>
            Join a stronger fitness community with expert trainers, modern equipment, and flexible membership plans.
          </p>
        </div>

        <div className="Footer-Links">
          <button onClick={() => onNavigate?.('home')}>Home</button>
          <button onClick={() => onNavigate?.('about')}>About Us</button>
          <button onClick={() => onNavigate?.('plans')}>Plans</button>
          <button onClick={() => onNavigate?.('trainers')}>Our Trainers</button>
          <button onClick={() => onNavigate?.('signup')}>Join Us</button>
        </div>
      </div>
    </footer>
  )
}

export default Footer

