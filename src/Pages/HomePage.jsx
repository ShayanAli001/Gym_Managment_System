import React from 'react'
import '../Css/HomePage.css'
import logo from '../assets/Logo.png'
import { FaFacebookF, FaInstagram, FaTwitter } from 'react-icons/fa'
import HomeImg from '../assets/HomeImg.png' 

const HomePage = ({ onNavigate }) => {
  return (
    <header className="Hero-Header">
      {/* Background Image & Overlay single layout element */}
      <img src={HomeImg} className="Hero-Bg" alt="Gym Background" />
      
      {/* Navigation Top Bar */}
      <nav className="Nav-Bar">
        <div className="Brand">
          <img src={logo} alt="Shayan Fitness Club Logo" />
          <div className="Brand-Text">
            <span>Shayan Fitness Club</span>
            <h1>Train Hard. Stay Strong.</h1>
          </div>
        </div>

        <div className="Nav-Links">
          <button onClick={() => onNavigate?.('home')}>Home</button>
          <button onClick={() => onNavigate?.('about')}>About Us</button>
          <button onClick={() => onNavigate?.('plans')}>Plans</button>
          <button onClick={() => onNavigate?.('trainers')}>Our Trainers</button>
          <button className="Login-Btn" onClick={() => onNavigate?.('login')}>Member Login</button>
        </div>

        <div className="Social-Box">
          <p>Follow us on:</p>
          <div className="Icons">
            <FaFacebookF className="icon-fb" />
            <FaInstagram className="icon-ig" />
            <FaTwitter className="icon-tw" />
          </div>
        </div>
      </nav>

      {/* Hero Content Section */}
      <article className="Hero-Content">
        <p className="Eyebrow">TRAIN HARD. BE STRONG. LIVE HEALTHY.</p>
        <h2 className="Main-Heading">
          BE <span className="Highlight">STRONG</span><br/>TRAINING HARD
        </h2>
        <p className="Description">
          Build strength, improve fitness, and train with expert guidance in a motivating gym environment.
        </p>
        <div className="Action-Group">
          <button className="CTA-Primary" onClick={() => onNavigate?.('login')}>Customer Login</button>
          <button className="CTA-Secondary" onClick={() => onNavigate?.('join')}>Join Us</button>
        </div>
      </article>
    </header>
  )
}

export default HomePage;