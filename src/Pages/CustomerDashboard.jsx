import { useEffect, useState } from 'react'
import '../Css/Dashboard.css'

const goalContent = {
  'Weight Loss': {
    workouts: ['HIIT + Cardio', 'Full Body Circuit', 'Incline Walk + Core', 'Bike + Mobility'],
    exercises: ['Treadmill Intervals', 'Burpees', 'Mountain Climbers', 'Kettlebell Swings'],
    diet: ['High protein meals', 'Low sugar', 'Calorie deficit', '3L water'],
  },
  'Weight Gain': {
    workouts: ['Strength Training', 'Push Pull Legs', 'Compound Lifts', 'Progressive Overload'],
    exercises: ['Squats', 'Bench Press', 'Deadlift', 'Rows'],
    diet: ['Calorie surplus', 'Protein shake', 'Rice / potatoes', '5 meals daily'],
  },
  'Muscle Gain': {
    workouts: ['Hypertrophy Training', 'Push Pull Legs', 'Upper Lower Split', 'Core + Mobility'],
    exercises: ['Dumbbell Press', 'Lat Pulldown', 'Leg Press', 'Shoulder Press'],
    diet: ['High protein', 'Balanced carbs', 'Creatine optional', 'Proper sleep'],
  },
  'Maintain Fitness': {
    workouts: ['Mixed Cardio', 'Strength Maintenance', 'Mobility', 'Core Training'],
    exercises: ['Jogging', 'Pushups', 'Planks', 'Cycling'],
    diet: ['Balanced meals', 'Water', 'Avoid junk food'],
  },
}

const emptyProfile = {
  currentWeight: '',
  targetWeight: '',
  goalType: '',
  trainingLevel: '',
}

function CustomerDashboard({ user, onLogout }) {
  const userId = user?.id || user?.email || 'guest'
  const profileKey = `shayanFitnessProfile:${userId}`
  const attendanceKey = `shayanAttendanceRecords:${userId}`

  const [profile, setProfile] = useState(emptyProfile)
  const [attendance, setAttendance] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    const savedProfile = JSON.parse(localStorage.getItem(profileKey)) || emptyProfile
    const savedAttendance = JSON.parse(localStorage.getItem(attendanceKey)) || []

    setProfile(savedProfile)
    setAttendance(savedAttendance)
  }, [profileKey, attendanceKey])

  const getTodayDate = () => {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const handleProfileChange = (event) => {
    const { name, value } = event.target

    setProfile({
      ...profile,
      [name]: value,
    })
  }

  const saveProfile = (event) => {
    event.preventDefault()

    if (!profile.currentWeight || !profile.targetWeight || !profile.goalType || !profile.trainingLevel) {
      setMessage('Please complete all profile fields before saving.')
      return
    }

    localStorage.setItem(profileKey, JSON.stringify(profile))
    setMessage('Fitness profile updated successfully.')
  }

  const updateAttendance = (status) => {
    const today = getTodayDate()
    const oldRecords = attendance.filter((record) => record.date !== today)

    const newRecord = {
      date: today,
      status,
      checkInTime: status === 'Present' ? getCurrentTime() : '',
    }

    const updatedRecords = [...oldRecords, newRecord].sort((a, b) => a.date.localeCompare(b.date))

    setAttendance(updatedRecords)
    localStorage.setItem(attendanceKey, JSON.stringify(updatedRecords))
  }

  const getCurrentStreak = () => {
    const presentDates = attendance
      .filter((record) => record.status === 'Present')
      .map((record) => record.date)

    let streak = 0
    const date = new Date()

    while (true) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const dateKey = `${year}-${month}-${day}`

      if (!presentDates.includes(dateKey)) {
        break
      }

      streak += 1
      date.setDate(date.getDate() - 1)
    }

    return streak
  }

  const getLastCheckIn = () => {
    const presentRecords = attendance
      .filter((record) => record.status === 'Present')
      .sort((a, b) => a.date.localeCompare(b.date))

    const lastRecord = presentRecords[presentRecords.length - 1]

    if (!lastRecord) {
      return 'No check-in yet'
    }

    return `${lastRecord.date} at ${lastRecord.checkInTime}`
  }

  const todayAttendance = attendance.find((record) => record.date === getTodayDate())

  const currentMonthRecords = attendance.filter((record) => {
    const recordDate = new Date(`${record.date}T00:00:00`)
    const today = new Date()

    return (
      recordDate.getMonth() === today.getMonth() &&
      recordDate.getFullYear() === today.getFullYear()
    )
  })

  const presentDays = currentMonthRecords.filter((record) => record.status === 'Present').length
  const markedDays = currentMonthRecords.length
  const attendanceRate = markedDays ? Math.round((presentDays / markedDays) * 100) : 0

  const recentRecords = [...currentMonthRecords]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)

  const currentWeight = Number(profile.currentWeight)
  const targetWeight = Number(profile.targetWeight)

  let progressTitle = 'Set your profile first'
  let progressDetail = 'Add your current weight, target weight, goal, and level to see progress.'
  let progressPercent = 0

  if (currentWeight && targetWeight && profile.goalType) {
    if (profile.goalType === 'Weight Loss') {
      const remaining = currentWeight - targetWeight

      if (remaining <= 0) {
        progressTitle = 'Target reached'
        progressDetail = 'You are at or below your target weight.'
        progressPercent = 100
      } else {
        progressTitle = `${remaining.toFixed(1)} kg to go`
        progressDetail = `You need to lose ${remaining.toFixed(1)} kg to reach your target.`
        progressPercent = Math.round((targetWeight / currentWeight) * 100)
      }
    } else {
      const remaining = targetWeight - currentWeight

      if (remaining <= 0) {
        progressTitle = 'Target reached'
        progressDetail = 'You are at or above your target weight.'
        progressPercent = 100
      } else {
        progressTitle = `${remaining.toFixed(1)} kg to go`
        progressDetail = `You need to gain ${remaining.toFixed(1)} kg to reach your target.`
        progressPercent = Math.round((currentWeight / targetWeight) * 100)
      }
    }
  }

  const selectedGoalContent = goalContent[profile.goalType]

  return (
    <div className="DashboardShell">
      <header className="DashboardTopBar">
        <div>
          <span className="DashboardKicker">Shayan Fitness Club</span>
          <h1>Customer Dashboard</h1>
        </div>

        <button type="button" className="DashboardButton SecondaryButton" onClick={onLogout}>
          Logout
        </button>
      </header>

      <section className="DashboardHero CustomerHero">
        <div>
          <span className="DashboardBadge">Welcome Back</span>
          <h2>{user?.name || 'Member'}</h2>
          <p>
            Update your fitness profile, mark daily attendance, and get goal-based workout and
            diet guidance from one dashboard.
          </p>
        </div>

        <div className="HeroStats">
          <div className="HeroStatCard">
            <strong>{presentDays}</strong>
            <span>Present This Month</span>
          </div>

          <div className="HeroStatCard">
            <strong>{profile.goalType || 'Not Set'}</strong>
            <span>Selected Goal</span>
          </div>
        </div>
      </section>

      <section className="DashboardGrid">
        <article className="DashboardCard DashboardWideCard">
          <span className="CardKicker">Update Fitness Profile</span>
          <h3>Editable Member Profile</h3>

          <form className="ProfileFormGrid" onSubmit={saveProfile}>
            <label className="DashboardField">
              <span>Current Weight KG</span>
              <input
                type="number"
                name="currentWeight"
                min="1"
                step="0.1"
                value={profile.currentWeight}
                onChange={handleProfileChange}
                placeholder="Enter current weight"
              />
            </label>

            <label className="DashboardField">
              <span>Target Weight KG</span>
              <input
                type="number"
                name="targetWeight"
                min="1"
                step="0.1"
                value={profile.targetWeight}
                onChange={handleProfileChange}
                placeholder="Enter target weight"
              />
            </label>

            <label className="DashboardField">
              <span>Goal Type</span>
              <select name="goalType" value={profile.goalType} onChange={handleProfileChange}>
                <option value="">Select goal</option>
                <option value="Weight Loss">Weight Loss</option>
                <option value="Weight Gain">Weight Gain</option>
                <option value="Muscle Gain">Muscle Gain</option>
                <option value="Maintain Fitness">Maintain Fitness</option>
              </select>
            </label>

            <label className="DashboardField">
              <span>Training Level</span>
              <select
                name="trainingLevel"
                value={profile.trainingLevel}
                onChange={handleProfileChange}
              >
                <option value="">Select level</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>

            <div className="DashboardFormFooter">
              <button type="submit" className="DashboardButton PrimaryButton">
                Save Profile
              </button>

              {message ? <p className="DashboardMessage">{message}</p> : null}
            </div>
          </form>
        </article>

        <article className="DashboardCard">
          <span className="CardKicker">Attendance</span>
          <h3>Daily Attendance</h3>
          <p>Mark today as present or absent. You can update today&apos;s status any time.</p>

          <div className="AttendanceActions">
            <button
              type="button"
              className={`DashboardButton AttendanceButton ${
                todayAttendance?.status === 'Present' ? 'AttendanceButtonActive' : ''
              }`}
              onClick={() => updateAttendance('Present')}
            >
              Present
            </button>

            <button
              type="button"
              className={`DashboardButton AttendanceButton ${
                todayAttendance?.status === 'Absent' ? 'AttendanceButtonActive' : ''
              }`}
              onClick={() => updateAttendance('Absent')}
            >
              Absent
            </button>
          </div>

          <div className="DashboardStatRows">
            <div className="DashboardStatRow">
              <span>Monthly Attendance</span>
              <strong>{presentDays} days</strong>
            </div>

            <div className="DashboardStatRow">
              <span>Current Streak</span>
              <strong>{getCurrentStreak()} days</strong>
            </div>

            <div className="DashboardStatRow">
              <span>Last Check-In</span>
              <strong>{getLastCheckIn()}</strong>
            </div>

            <div className="DashboardStatRow">
              <span>Attendance Rate</span>
              <strong>{attendanceRate}%</strong>
            </div>
          </div>
        </article>

        <article className="DashboardCard">
          <span className="CardKicker">Goal Progress</span>
          <h3>{profile.goalType || 'No Goal Selected'}</h3>
          <p>{progressDetail}</p>

          <div className="ProgressWrap">
            <div className="ProgressTop">
              <span>{progressTitle}</span>
              <strong>{progressPercent}%</strong>
            </div>

            <div className="ProgressBar">
              <div className="ProgressFill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <div className="DashboardMiniStats">
            <div>
              <span>Current Weight</span>
              <strong>{profile.currentWeight || '--'} kg</strong>
            </div>

            <div>
              <span>Target Weight</span>
              <strong>{profile.targetWeight || '--'} kg</strong>
            </div>

            <div>
              <span>Training Level</span>
              <strong>{profile.trainingLevel || '--'}</strong>
            </div>
          </div>
        </article>

        <article className="DashboardCard">
          <span className="CardKicker">Recommended Workout</span>
          <h3>{profile.goalType ? `${profile.goalType} Program` : 'Select a goal first'}</h3>

          <h4 className="DashboardSubheading">Workout Plan</h4>
          <ul className="DashboardList">
            {(selectedGoalContent?.workouts || ['Save your goal to view workout recommendations.']).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h4 className="DashboardSubheading">Exercises</h4>
          <ul className="DashboardList">
            {(selectedGoalContent?.exercises || ['Workout exercises will appear after profile setup.']).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="DashboardCard">
          <span className="CardKicker">Diet Guidance</span>
          <h3>{profile.goalType || 'Goal Based Diet'}</h3>

          <ul className="DashboardList">
            {(selectedGoalContent?.diet || ['Diet guidance will appear after profile setup.']).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="DashboardCard">
          <span className="CardKicker">Membership Info</span>
          <h3>{user?.membership || 'Membership Not Assigned'}</h3>

          <div className="DashboardStatRows">
            <div className="DashboardStatRow">
              <span>Member Email</span>
              <strong>{user?.email || 'Not available'}</strong>
            </div>

            <div className="DashboardStatRow">
              <span>Assigned Trainer</span>
              <strong>{user?.assignedTrainer || 'Not assigned yet'}</strong>
            </div>
          </div>
        </article>

        <article className="DashboardCard">
          <span className="CardKicker">Recent Attendance</span>
          <h3>Current Month Records</h3>

          {recentRecords.length ? (
            <ul className="DashboardList">
              {recentRecords.map((record) => (
                <li key={record.date}>
                  {record.date} - {record.status}
                  {record.checkInTime ? ` at ${record.checkInTime}` : ''}
                </li>
              ))}
            </ul>
          ) : (
            <p>No attendance marked for this month yet.</p>
          )}
        </article>
      </section>
    </div>
  )
}

export default CustomerDashboard