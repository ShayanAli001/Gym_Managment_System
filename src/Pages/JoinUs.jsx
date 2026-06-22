import React from 'react'
import '../Css/JoinUs.css'

const benefits = [
  {
    title: 'Flexible Membership',
    text: 'Choose a plan that matches your routine, budget, and fitness goals without any confusion.',
  },
  {
    title: 'Expert Guidance',
    text: 'Our trainers help beginners and advanced members with proper workout structure and progress tracking.',
  },
  {
    title: 'Motivating Environment',
    text: 'Train in a focused gym atmosphere with modern equipment, strong community support, and real energy.',
  },
]

const JoinUs = ({ onNavigate }) => {
  return (
    <section className="JoinUs-Section">
      <div className="JoinUs-Header">
        <span className="JoinUs-Eyebrow">JOIN US</span>
        <h1 className="JoinUs-Title">START YOUR FITNESS JOURNEY TODAY</h1>
        <p className="JoinUs-Text">
          Whether you want to lose weight, gain strength, or stay active, Shayan Fitness Club gives
          you the right environment to begin and stay consistent.
        </p>
      </div>

      <div className="JoinUs-Cards">
        {benefits.map((benefit) => (
          <div className="JoinUs-Card" key={benefit.title}>
            <h3>{benefit.title}</h3>
            <p>{benefit.text}</p>
          </div>
        ))}
      </div>

      <div className="JoinUs-CTA">
        <button onClick={() => onNavigate?.('signup')}>Join Us Now</button>
        <button className="Secondary-CTA" onClick={() => onNavigate?.('plans')}>
          View Membership Plans
        </button>
      </div>
    </section>
  )
}

export default JoinUs

