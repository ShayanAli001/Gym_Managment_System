import React from 'react'
import { FaDumbbell, FaAppleAlt, FaHeartbeat, FaStar } from 'react-icons/fa'
import '../Css/AboutUs.css'

const AboutUs = ({ onNavigate }) => {
  return (
    <section className="About-Section">
      <div className="About-Header">
        <span className="About-Eyebrow">WHY CHOSE US?</span>
        <h1 className="About-Title">PUSH YOUR LIMITS FORWARD</h1>
      </div>

      <div className="About-Cards">
        <div className="About-Card">
          <div className="Card-Icon">
            <FaDumbbell />
          </div>
          <h3>Modern Equipment</h3>
          <p>State-of-the-art machines, free weights, and premium gear — everything you need for a serious workout under one roof.</p>
        </div>

        <div className="About-Card">
          <div className="Card-Icon">
            <FaAppleAlt />
          </div>
          <h3>Healthy Nutrition Plan</h3>
          <p>Custom meal plans designed by our nutrition experts to fuel your training and maximize your results.</p>
        </div>

        <div className="About-Card">
          <div className="Card-Icon">
            <FaHeartbeat />
          </div>
          <h3>Professional Training Plan</h3>
          <p>Structured programs built by certified trainers — whether you're a beginner or an advanced athlete, we've got you covered.</p>
        </div>

        <div className="About-Card">
          <div className="Card-Icon">
            <FaStar />
          </div>
          <h3>Unique To Your Needs</h3>
          <p>No cookie-cutter routines. Every member gets a personalized plan based on their goals, fitness level, and schedule.</p>
        </div>
      </div>
    </section>
  )
}

export default AboutUs
