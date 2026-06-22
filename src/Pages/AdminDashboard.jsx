import { useEffect, useMemo, useState } from 'react'
import '../Css/Dashboard.css'
import { api, getApiAssetUrl, getApiErrorMessage } from '../lib/api'

// #region debug-point A:trainer-admin-ui
const reportTrainerDebug = (hypothesisId, msg, data = {}, runId = 'pre-fix') =>
  fetch('http://127.0.0.1:7778/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: 'trainer-upload-fail',
      runId,
      hypothesisId,
      location: 'src/Pages/AdminDashboard.jsx',
      msg,
      data,
      ts: Date.now(),
    }),
  }).catch(() => {})
// #endregion

const emptyMemberForm = {
  fullName: '',
  fatherName: '',
  dob: '',
  email: '',
  password: '',
  gender: 'male',
  plan: 'standard',
}

const emptyTrainerForm = {
  name: '',
  email: '',
  role: '',
  specialty: '',
  exp: '',
  shift: '',
  imageUrl: '',
  imageFile: null,
  selectedImage: '',
}

const emptyPackageForm = {
  name: '',
  price: '',
  detail: '',
}

function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('trainers')
  const [trainers, setTrainers] = useState([])
  const [members, setMembers] = useState([])
  const [requestedMembers, setRequestedMembers] = useState([])
  const [packages, setPackages] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingMemberId, setEditingMemberId] = useState('')
  const [memberForm, setMemberForm] = useState(emptyMemberForm)
  const [editingTrainerId, setEditingTrainerId] = useState('')
  const [trainerForm, setTrainerForm] = useState(emptyTrainerForm)
  const [trainerPreviewUrl, setTrainerPreviewUrl] = useState('')
  const [trainerGalleryImages, setTrainerGalleryImages] = useState([])
  const [editingPackageId, setEditingPackageId] = useState('')
  const [packageForm, setPackageForm] = useState(emptyPackageForm)

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setMessage('')
      const [trainersResponse, membersResponse, requestedResponse, packagesResponse, galleryResponse] = await Promise.all([
        api.get('/api/trainers'),
        api.get('/api/members'),
        api.get('/api/new-members'),
        api.get('/api/packages'),
        api.get('/api/trainer-gallery'),
      ])

      setTrainers(trainersResponse.data.trainers || [])
      setMembers(membersResponse.data.members || [])
      setRequestedMembers(requestedResponse.data.requestedMembers || [])
      setPackages(packagesResponse.data.packages || [])
      setTrainerGalleryImages(galleryResponse.data.images || [])
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to connect to backend server.'))
      setTrainers([])
      setMembers([])
      setRequestedMembers([])
      setPackages([])
      setTrainerGalleryImages([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()

    window.addEventListener('focus', loadDashboardData)

    return () => {
      window.removeEventListener('focus', loadDashboardData)
    }
  }, [])

  useEffect(() => {
    if (trainerForm.imageFile) {
      const previewUrl = URL.createObjectURL(trainerForm.imageFile)
      setTrainerPreviewUrl(previewUrl)

      return () => {
        URL.revokeObjectURL(previewUrl)
      }
    }

    setTrainerPreviewUrl(getApiAssetUrl(trainerForm.selectedImage || trainerForm.imageUrl))
    return undefined
  }, [trainerForm.imageFile, trainerForm.imageUrl, trainerForm.selectedImage])

  const resetMemberForm = () => {
    setEditingMemberId('')
    setMemberForm(emptyMemberForm)
  }

  const resetTrainerForm = () => {
    setEditingTrainerId('')
    setTrainerForm(emptyTrainerForm)
  }

  const resetPackageForm = () => {
    setEditingPackageId('')
    setPackageForm(emptyPackageForm)
  }

  const startEditMember = (member) => {
    setEditingMemberId(member._id)

    setMemberForm({
      fullName: member.fullName || '',
      fatherName: member.fatherName || '',
      dob: member.dob || '',
      email: member.email || '',
      password: member.password || '',
      gender: member.gender || 'male',
      plan: member.plan || 'standard',
    })
  }

  const handleMemberFormChange = (event) => {
    const { name, value } = event.target

    setMemberForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const updateMember = async (memberId) => {
    try {
      setMessage('')
      const { data } = await api.put(`/api/members/${memberId}`, memberForm)
      setMessage(data.message || 'Member updated successfully.')
      resetMemberForm()
      loadDashboardData()
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Backend server is not available for member updates.'))
    }
  }

  const deleteMember = async (memberId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this member?')

    if (!confirmDelete) {
      return
    }

    try {
      setMessage('')
      const { data } = await api.delete(`/api/members/${memberId}`)
      setMessage(data.message || 'Member deleted successfully.')

      if (editingMemberId === memberId) {
        resetMemberForm()
      }

      loadDashboardData()
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Backend server is not available for member deletion.'))
    }
  }

  const markPaid = async (memberId) => {
    try {
      setMessage('')
      const { data } = await api.post(`/api/new-members/${memberId}/paid`)
      setMessage(data.message || 'Member marked as paid.')
      setActiveTab('members')
      loadDashboardData()
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Backend server is not available for updating payment.'))
    }
  }

  const startEditTrainer = (trainer) => {
    setEditingTrainerId(trainer._id)
    setTrainerForm({
      name: trainer.name || '',
      email: trainer.email || '',
      role: trainer.role || '',
      specialty: trainer.specialty || '',
      exp: trainer.exp || '',
      shift: trainer.shift || '',
      imageUrl: trainer.imageUrl || trainer.img || '',
      imageFile: null,
      selectedImage: trainer.imageUrl || trainer.img || '',
    })
  }

  const handleTrainerFormChange = (event) => {
    const { files, name, type, value } = event.target
    // #region debug-point A:trainer-file-change
    reportTrainerDebug('A', '[DEBUG] Trainer form field changed.', {
      field: name,
      type,
      hasFile: Boolean(files?.[0]),
      fileName: files?.[0]?.name || '',
      fileType: files?.[0]?.type || '',
      fileSize: files?.[0]?.size || 0,
      value: type === 'file' ? '' : value,
    })
    // #endregion
    setTrainerForm((current) => {
      if (type === 'file') {
        return {
          ...current,
          imageFile: files?.[0] || null,
          selectedImage: '',
        }
      }

      if (name === 'selectedImage') {
        return {
          ...current,
          selectedImage: value,
          imageFile: null,
        }
      }

      return {
        ...current,
        [name]: value,
      }
    })
  }

  const saveTrainer = async () => {
    try {
      setMessage('')

      const trainerPayload = new FormData()
      trainerPayload.append('name', trainerForm.name)
      trainerPayload.append('email', trainerForm.email)
      trainerPayload.append('role', trainerForm.role)
      trainerPayload.append('specialty', trainerForm.specialty)
      trainerPayload.append('exp', trainerForm.exp)
      trainerPayload.append('shift', trainerForm.shift)

      if (trainerForm.imageFile) {
        trainerPayload.append('image', trainerForm.imageFile)
      }

      if (trainerForm.selectedImage) {
        trainerPayload.append('selectedImage', trainerForm.selectedImage)
      }

      if (trainerForm.imageUrl) {
        trainerPayload.append('existingImageUrl', trainerForm.imageUrl)
      }

      const method = editingTrainerId ? 'PUT' : 'POST'
      // #region debug-point A:trainer-save-start
      reportTrainerDebug('A', '[DEBUG] Trainer save started from admin UI.', {
        method,
        editingTrainerId,
        name: trainerForm.name,
        role: trainerForm.role,
        hasImageFile: Boolean(trainerForm.imageFile),
        imageFileName: trainerForm.imageFile?.name || '',
        imageFileType: trainerForm.imageFile?.type || '',
        imageFileSize: trainerForm.imageFile?.size || 0,
        hasExistingImageUrl: Boolean(trainerForm.imageUrl),
      })
      // #endregion
      const response = editingTrainerId
        ? await api.put(`/api/trainers/${editingTrainerId}`, trainerPayload)
        : await api.post('/api/trainers', trainerPayload)

      // #region debug-point A:trainer-save-success
      reportTrainerDebug('A', '[DEBUG] Trainer save succeeded on admin UI.', {
        method,
        trainerId: response.data.trainer?._id || editingTrainerId || '',
        imageUrl: response.data.trainer?.imageUrl || '',
        responseMessage: response.data.message || '',
      })
      // #endregion
      setMessage(response.data.message || 'Trainer saved successfully.')
      resetTrainerForm()
      await loadDashboardData()
    } catch (error) {
      // #region debug-point A:trainer-save-error
      reportTrainerDebug('A', '[DEBUG] Trainer save failed on admin UI.', {
        method: editingTrainerId ? 'PUT' : 'POST',
        status: error?.response?.status || null,
        message: getApiErrorMessage(error, 'Backend server is not available for trainer updates.'),
      })
      // #endregion
      setMessage(getApiErrorMessage(error, 'Backend server is not available for trainer updates.'))
    }
  }

  const deleteTrainer = async (trainerId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this trainer?')

    if (!confirmDelete) {
      return
    }

    try {
      setMessage('')
      const { data } = await api.delete(`/api/trainers/${trainerId}`)

      if (editingTrainerId === trainerId) {
        resetTrainerForm()
      }

      setMessage(data.message || 'Trainer deleted successfully.')
      await loadDashboardData()
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Backend server is not available for trainer deletion.'))
    }
  }

  const startEditPackage = (packageItem) => {
    setEditingPackageId(packageItem._id)
    setPackageForm({
      name: packageItem.name || '',
      price: packageItem.price || '',
      detail: packageItem.detail || '',
    })
  }

  const handlePackageFormChange = (event) => {
    const { name, value } = event.target
    setPackageForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const savePackage = async () => {
    try {
      setMessage('')
      const method = editingPackageId ? 'PUT' : 'POST'
      const response = editingPackageId
        ? await api.put(`/api/packages/${editingPackageId}`, packageForm)
        : await api.post('/api/packages', packageForm)

      setMessage(response.data.message || 'Package saved successfully.')
      resetPackageForm()
      await loadDashboardData()
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Backend server is not available for package updates.'))
    }
  }

  const deletePackage = async (packageId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this package?')

    if (!confirmDelete) {
      return
    }

    try {
      setMessage('')
      const { data } = await api.delete(`/api/packages/${packageId}`)

      if (editingPackageId === packageId) {
        resetPackageForm()
      }

      setMessage(data.message || 'Package deleted successfully.')
      await loadDashboardData()
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Backend server is not available for package deletion.'))
    }
  }

  const renderMemberForm = (memberId) => {
    return (
      <div style={{ marginTop: '16px' }}>
        <div className="ProfileFormGrid">
          <label className="DashboardField">
            <span>Full Name</span>
            <input
              type="text"
              name="fullName"
              value={memberForm.fullName}
              onChange={handleMemberFormChange}
            />
          </label>

          <label className="DashboardField">
            <span>Father&apos;s Name</span>
            <input
              type="text"
              name="fatherName"
              value={memberForm.fatherName}
              onChange={handleMemberFormChange}
            />
          </label>

          <label className="DashboardField">
            <span>Date of Birth</span>
            <input
              type="date"
              name="dob"
              value={memberForm.dob}
              onChange={handleMemberFormChange}
            />
          </label>

          <label className="DashboardField">
            <span>Email</span>
            <input
              type="email"
              name="email"
              value={memberForm.email}
              onChange={handleMemberFormChange}
            />
          </label>

          <label className="DashboardField">
            <span>Password</span>
            <input
              type="text"
              name="password"
              value={memberForm.password}
              onChange={handleMemberFormChange}
            />
          </label>

          <label className="DashboardField">
            <span>Gender</span>
            <select name="gender" value={memberForm.gender} onChange={handleMemberFormChange}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>

          <label className="DashboardField">
            <span>Plan</span>
            <select name="plan" value={memberForm.plan} onChange={handleMemberFormChange}>
              {packages.length ? (
                packages.map((packageItem) => (
                  <option key={packageItem._id} value={packageItem.name}>
                    {packageItem.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="basic">Basic</option>
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                  <option value="personal-training">Personal Training</option>
                </>
              )}
            </select>
          </label>
        </div>

        <div className="AttendanceActions" style={{ marginTop: '16px' }}>
          <button
            type="button"
            className="DashboardButton PrimaryButton"
            onClick={() => updateMember(memberId)}
          >
            Save Changes
          </button>

          <button
            type="button"
            className="DashboardButton SecondaryButton"
            onClick={resetMemberForm}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  const renderTrainers = () => {
    return (
      <>
        <article className="DashboardCard DashboardWideCard">
          <span className="CardKicker">{editingTrainerId ? 'Edit Trainer' : 'Add Trainer'}</span>
          <h3>{editingTrainerId ? 'Update Trainer' : 'Create New Trainer'}</h3>
          <div className="ProfileFormGrid">
            <label className="DashboardField">
              <span>Name</span>
              <input type="text" name="name" value={trainerForm.name} onChange={handleTrainerFormChange} />
            </label>
            <label className="DashboardField">
              <span>Email</span>
              <input type="email" name="email" value={trainerForm.email} onChange={handleTrainerFormChange} />
            </label>
            <label className="DashboardField">
              <span>Role</span>
              <input type="text" name="role" value={trainerForm.role} onChange={handleTrainerFormChange} />
            </label>
            <label className="DashboardField">
              <span>Specialty</span>
              <input type="text" name="specialty" value={trainerForm.specialty} onChange={handleTrainerFormChange} />
            </label>
            <label className="DashboardField">
              <span>Experience</span>
              <input type="text" name="exp" value={trainerForm.exp} onChange={handleTrainerFormChange} />
            </label>
            <label className="DashboardField">
              <span>Shift</span>
              <input type="text" name="shift" value={trainerForm.shift} onChange={handleTrainerFormChange} />
            </label>
          </div>
          {trainerGalleryImages.length ? (
            <div style={{ marginBottom: '16px' }}>
              <p style={{ marginBottom: '12px' }}>Trainer images</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '12px' }}>
                {trainerGalleryImages.map((image) => {
                  const isSelected = trainerForm.selectedImage === image.value

                  return (
                    <button
                      key={image.value}
                      type="button"
                      onClick={() =>
                        handleTrainerFormChange({
                          target: { name: 'selectedImage', value: image.value, type: 'select-one' },
                        })
                      }
                      style={{
                        border: isSelected ? '2px solid #ff8c32' : '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '14px',
                        padding: '6px',
                        background: 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={getApiAssetUrl(image.value)}
                        alt={image.name}
                        style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '10px' }}
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          ) : (
            <p style={{ marginBottom: '16px' }}>No trainer images available.</p>
          )}
          {trainerPreviewUrl ? (
            <div style={{ marginBottom: '16px' }}>
              <img
                src={trainerPreviewUrl}
                alt={trainerForm.name || 'Trainer preview'}
                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '16px' }}
              />
            </div>
          ) : null}
          <div className="AttendanceActions">
            <button type="button" className="DashboardButton PrimaryButton" onClick={saveTrainer}>
              {editingTrainerId ? 'Save Trainer' : 'Add Trainer'}
            </button>
            <button type="button" className="DashboardButton SecondaryButton" onClick={resetTrainerForm}>
              Cancel
            </button>
          </div>
        </article>
        {trainers.length ? (
          trainers.map((trainer) => (
            <article className="DashboardCard" key={trainer._id}>
              <span className="CardKicker">Trainer</span>
              {trainer.imageUrl || trainer.img ? (
                <img
                  src={getApiAssetUrl(trainer.imageUrl || trainer.img)}
                  alt={trainer.name || 'Trainer'}
                  style={{ width: '100%', maxWidth: '180px', height: '180px', objectFit: 'cover', borderRadius: '16px', marginBottom: '16px' }}
                />
              ) : null}
              <h3>{trainer.name || 'Trainer Name'}</h3>
              <p>Role: {trainer.role || 'Not available'}</p>
              <p>Email: {trainer.email || 'Not available'}</p>
              <p>Specialty: {trainer.specialty || 'Not added'}</p>
              <p>Experience: {trainer.exp || 'Not added'}</p>
              <p>Shift: {trainer.shift || 'Not added'}</p>
              <div className="AttendanceActions">
                <button
                  type="button"
                  className="DashboardButton AttendanceButton"
                  onClick={() => startEditTrainer(trainer)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="DashboardButton SecondaryButton"
                  onClick={() => deleteTrainer(trainer._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        ) : (
          <article className="DashboardCard DashboardWideCard">
            <span className="CardKicker">Trainers</span>
            <h3>No Trainers Found</h3>
            <p>No trainers found in the database.</p>
          </article>
        )}
      </>
    )
  }

  const renderMembers = () => {
    if (!members.length) {
      return (
        <article className="DashboardCard DashboardWideCard">
          <span className="CardKicker">Members</span>
          <h3>No Members Found</h3>
          <p>No paid members found yet.</p>
        </article>
      )
    }

    return members.map((member) => (
      <article className="DashboardCard" key={member._id}>
        <span className="CardKicker">Member</span>
        <h3>{member.fullName || 'Member Name'}</h3>
        <p>Email: {member.email || 'Not available'}</p>
        <p>Plan: {member.plan || 'Not selected'}</p>
        <p>Fee Status: {member.feeStatus || 'paid'}</p>
        <p>Gender: {member.gender || 'Not selected'}</p>

        <div className="AttendanceActions" style={{ marginTop: '16px' }}>
          <button
            type="button"
            className="DashboardButton AttendanceButton"
            onClick={() => startEditMember(member)}
          >
            Edit
          </button>

          <button
            type="button"
            className="DashboardButton SecondaryButton"
            onClick={() => deleteMember(member._id)}
          >
            Delete
          </button>
        </div>

        {editingMemberId === member._id ? renderMemberForm(member._id) : null}
      </article>
    ))
  }

  const renderRequestedMembers = () => {
    if (!requestedMembers.length) {
      return (
        <article className="DashboardCard DashboardWideCard">
          <span className="CardKicker">Requests</span>
          <h3>No Requested Members</h3>
          <p>No pending requests in the new_member collection.</p>
        </article>
      )
    }

    return requestedMembers.map((member) => (
      <article className="DashboardCard" key={member._id}>
        <span className="CardKicker">Requested</span>
        <h3>{member.fullName || 'Member Request'}</h3>
        <p>Email: {member.email || 'Not available'}</p>
        <p>Plan: {member.plan || 'Not selected'}</p>
        <p>Fee Status: {member.feeStatus || 'pending'}</p>
        <p>
          Requested:{' '}
          {member.requestedAt
            ? new Date(member.requestedAt).toLocaleDateString()
            : 'Today'}
        </p>

        <button
          type="button"
          className="DashboardButton PrimaryButton"
          style={{ marginTop: '16px' }}
          onClick={() => markPaid(member._id)}
        >
          Paid
        </button>
      </article>
    ))
  }

  const renderPackages = () => {
    return (
      <>
        <article className="DashboardCard DashboardWideCard">
          <span className="CardKicker">{editingPackageId ? 'Edit Package' : 'Add Package'}</span>
          <h3>{editingPackageId ? 'Update Package' : 'Create New Package'}</h3>
          <div className="ProfileFormGrid">
            <label className="DashboardField">
              <span>Package Name</span>
              <input type="text" name="name" value={packageForm.name} onChange={handlePackageFormChange} />
            </label>
            <label className="DashboardField">
              <span>Price</span>
              <input type="text" name="price" value={packageForm.price} onChange={handlePackageFormChange} />
            </label>
            <label className="DashboardField" style={{ gridColumn: '1 / -1' }}>
              <span>Detail</span>
              <input type="text" name="detail" value={packageForm.detail} onChange={handlePackageFormChange} />
            </label>
          </div>
          <div className="AttendanceActions">
            <button type="button" className="DashboardButton PrimaryButton" onClick={savePackage}>
              {editingPackageId ? 'Save Package' : 'Add Package'}
            </button>
            <button type="button" className="DashboardButton SecondaryButton" onClick={resetPackageForm}>
              Cancel
            </button>
          </div>
        </article>
        {packages.length ? (
          packages.map((packageItem) => (
            <article className="DashboardCard" key={packageItem._id}>
              <span className="CardKicker">Package</span>
              <h3>{packageItem.name || 'Package Name'}</h3>
              <p>Price: {packageItem.price || 'Not added'}</p>
              <p>{packageItem.detail || 'No detail added.'}</p>
              <div className="AttendanceActions">
                <button
                  type="button"
                  className="DashboardButton AttendanceButton"
                  onClick={() => startEditPackage(packageItem)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="DashboardButton SecondaryButton"
                  onClick={() => deletePackage(packageItem._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        ) : (
          <article className="DashboardCard DashboardWideCard">
            <span className="CardKicker">Packages</span>
            <h3>No Packages Found</h3>
            <p>No packages found in the database.</p>
          </article>
        )}
      </>
    )
  }

  const showTabData = () => {
    if (loading) {
      return (
        <article className="DashboardCard DashboardWideCard">
          <span className="CardKicker">Loading</span>
          <h3>Please wait</h3>
          <p>Loading dashboard data.</p>
        </article>
      )
    }

    if (activeTab === 'trainers') {
      return renderTrainers()
    }

    if (activeTab === 'members') {
      return renderMembers()
    }

    if (activeTab === 'requested') {
      return renderRequestedMembers()
    }

    if (activeTab === 'packages') {
      return renderPackages()
    }

    return null
  }

  const summary = useMemo(
    () => ({
      members: members.length,
      requested: requestedMembers.length,
      trainers: trainers.length,
      packages: packages.length,
    }),
    [members.length, packages.length, requestedMembers.length, trainers.length],
  )

  return (
    <div className="DashboardShell">
      <header className="DashboardTopBar">
        <div>
          <span className="DashboardKicker">Private Admin Portal</span>
          <h1>Admin Dashboard</h1>
        </div>

        <button type="button" className="DashboardButton SecondaryButton" onClick={onLogout}>
          Logout
        </button>
      </header>

      <section className="DashboardHero AdminHero">
        <div>
          <span className="DashboardBadge">Restricted Access</span>
          <h2>{user?.name || 'Shayan Admin'}</h2>
        </div>

        <div className="HeroStats">
          <div className="HeroStatCard">
            <strong>{summary.members}</strong>
            <span>Active Members</span>
          </div>

          <div className="HeroStatCard">
            <strong>{summary.requested}</strong>
            <span>Pending Requests</span>
          </div>
        </div>
      </section>

      <section className="DashboardGrid">
        <article className="DashboardCard DashboardWideCard">
          <span className="CardKicker">Admin Controls</span>
          <h3>Manage Club Data</h3>
          <p>
            View trainers, all members, and requested members here. Click Paid on a requested member
            to move them to all members.
          </p>

          <div className="AttendanceActions">
            <button
              type="button"
              className={`DashboardButton AttendanceButton ${
                activeTab === 'trainers' ? 'AttendanceButtonActive' : ''
              }`}
              onClick={() => setActiveTab('trainers')}
            >
              All Trainers
            </button>

            <button
              type="button"
              className={`DashboardButton AttendanceButton ${
                activeTab === 'members' ? 'AttendanceButtonActive' : ''
              }`}
              onClick={() => setActiveTab('members')}
            >
              All Members
            </button>

            <button
              type="button"
              className={`DashboardButton AttendanceButton ${
                activeTab === 'requested' ? 'AttendanceButtonActive' : ''
              }`}
              onClick={() => setActiveTab('requested')}
            >
              Requested Members
            </button>
            <button
              type="button"
              className={`DashboardButton AttendanceButton ${
                activeTab === 'packages' ? 'AttendanceButtonActive' : ''
              }`}
              onClick={() => setActiveTab('packages')}
            >
              Packages
            </button>
          </div>

          {message ? (
            <p className="DashboardMessage" style={{ marginTop: '16px' }}>
              {message}
            </p>
          ) : null}
        </article>
      </section>

      <section className="DashboardGrid">{showTabData()}</section>
    </div>
  )
}

export default AdminDashboard
