import express from 'express'
import fs from 'fs'
import multer from 'multer'
import path from 'path'
import {
  AdminModel,
  MemberModel,
  NewMemberModel,
  PackageModel,
  TrainerModel,
  connectDatabase,
} from './mongose.js'

const app = express()
const port = 3000
const trainerUploadsDirectory = path.join(process.cwd(), 'public', 'uploads', 'trainers')
const trainerGalleryDirectory = path.join(process.cwd(), 'public', 'trainer-images')

// #region debug-point B:trainer-backend
const reportTrainerDebug = (hypothesisId, msg, data = {}, runId = 'pre-fix') =>
  fetch('http://127.0.0.1:7778/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: 'trainer-upload-fail',
      runId,
      hypothesisId,
      location: 'src/conection/conn.js',
      msg,
      data,
      ts: Date.now(),
    }),
  }).catch(() => {})
// #endregion

fs.mkdirSync(trainerUploadsDirectory, { recursive: true })
fs.mkdirSync(trainerGalleryDirectory, { recursive: true })

const trainerUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, trainerUploadsDirectory)
    },
    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname || '').toLowerCase()
      const baseName = path
        .basename(file.originalname || 'trainer', extension)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
      const safeName = baseName || 'trainer'
      callback(null, `${Date.now()}-${safeName}${extension || '.jpg'}`)
    },
  }),
  fileFilter: (_req, file, callback) => {
    if (file.mimetype?.startsWith('image/')) {
      callback(null, true)
      return
    }

    callback(new Error('Only image files are allowed for trainer uploads.'))
  },
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
})

const runTrainerUpload = (req, res) =>
  new Promise((resolve, reject) => {
    trainerUpload.single('image')(req, res, (error) => {
      if (error) {
        reject(error)
        return
      }

      resolve()
    })
  })

const getTrainerImagePath = (file) => (file ? `/uploads/trainers/${file.filename}` : '')
const getSelectedTrainerImagePath = (value) =>
  typeof value === 'string' && /^\/trainer-images\/[A-Za-z0-9._-]+$/.test(value.trim()) ? value.trim() : ''

const getTrainerGalleryImages = () =>
  fs
    .readdirSync(trainerGalleryDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => /\.(jpg|jpeg|png|webp|gif)$/i.test(fileName))
    .sort((first, second) => first.localeCompare(second))
    .map((fileName) => ({
      name: fileName,
      value: `/trainer-images/${fileName}`,
    }))

const removeTrainerImageFile = (imageUrl) => {
  const fileName = imageUrl ? path.basename(imageUrl) : ''

  if (!fileName || fileName === '.' || fileName === '..') {
    return
  }

  const filePath = path.join(trainerUploadsDirectory, fileName)

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
}

app.use(express.json())
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')))
app.use('/trainer-images', express.static(path.join(process.cwd(), 'public', 'trainer-images')))

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')

  if (req.method === 'OPTIONS') {
    res.sendStatus(200)
    return
  }

  next()
})

app.get('/', (req, res) => {
  res.json({ message: 'Shayan Fitness Club API is running' })
})

app.post('/api/admin/login', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase()
    const password = req.body.password?.trim()

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' })
      return
    }

    const admin = await AdminModel.findOne({ email })

    if (!admin) {
      res.status(401).json({ message: 'Admin email not found in database.' })
      return
    }

    if (admin.password && admin.password !== password) {
      res.status(401).json({ message: 'Invalid admin password.' })
      return
    }

    res.json({
      user: {
        id: admin._id,
        role: 'admin',
        name: admin.name || 'Admin',
        email: admin.email,
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Admin login failed.' })
  }
})

app.post('/api/member/login', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase()
    const password = req.body.password?.trim()

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' })
      return
    }

    const member = await MemberModel.findOne({ email })

    if (!member) {
      const pendingMember = await NewMemberModel.findOne({ email })

      if (pendingMember) {
        res.status(403).json({ message: 'Your membership is pending admin approval.' })
        return
      }

      res.status(401).json({ message: 'Customer account not found.' })
      return
    }

    if (member.password !== password) {
      res.status(401).json({ message: 'Invalid email or password.' })
      return
    }

    res.json({
      user: {
        id: member._id,
        role: 'customer',
        name: member.fullName || 'Member',
        email: member.email,
        membership: member.plan || 'Membership Active',
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Customer login failed.' })
  }
})

app.post('/api/new-members', async (req, res) => {
  try {
    const payload = {
      fullName: req.body.fullName?.trim(),
      fatherName: req.body.fatherName?.trim(),
      dob: req.body.dob || '',
      email: req.body.email?.trim().toLowerCase(),
      password: req.body.password?.trim(),
      gender: req.body.gender || '',
      plan: req.body.plan || '',
      feeStatus: 'pending',
      status: 'requested',
    }

    if (!payload.fullName || !payload.email || !payload.password || !payload.plan) {
      res.status(400).json({ message: 'Full name, email, password, and plan are required.' })
      return
    }

    const existingMember = await MemberModel.findOne({ email: payload.email })
    const existingRequest = await NewMemberModel.findOne({ email: payload.email })

    if (existingMember || existingRequest) {
      res.status(409).json({ message: 'This email already exists in members or requests.' })
      return
    }

    const newMember = await NewMemberModel.create(payload)
    res.status(201).json({ message: 'Membership request saved.', newMember })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not save membership request.' })
  }
})

app.get('/api/trainers', async (req, res) => {
  try {
    const trainers = await TrainerModel.find().sort({ name: 1 })
    res.json({ trainers })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not fetch trainers.' })
  }
})

app.get('/api/trainer-gallery', (_req, res) => {
  try {
    const images = getTrainerGalleryImages()
    res.json({ images })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not fetch trainer gallery.' })
  }
})

app.post('/api/trainers', async (req, res) => {
  try {
    // #region debug-point B:trainer-post-start
    reportTrainerDebug('B', '[DEBUG] Backend trainer create request started.', {
      method: req.method,
      path: req.path,
      contentType: req.headers['content-type'] || '',
    })
    // #endregion
    await runTrainerUpload(req, res)

    const payload = {
      name: req.body.name?.trim(),
      email: req.body.email?.trim().toLowerCase(),
      role: req.body.role?.trim(),
      specialty: req.body.specialty?.trim(),
      exp: req.body.exp?.trim(),
      shift: req.body.shift?.trim(),
      imageUrl: getTrainerImagePath(req.file) || getSelectedTrainerImagePath(req.body.selectedImage),
    }

    // #region debug-point B:trainer-post-payload
    reportTrainerDebug('B', '[DEBUG] Backend trainer create parsed payload.', {
      payload,
      hasFile: Boolean(req.file),
      fileName: req.file?.originalname || '',
      storedFileName: req.file?.filename || '',
      fileMimeType: req.file?.mimetype || '',
      fileSize: req.file?.size || 0,
    })
    // #endregion

    if (!payload.name || !payload.role) {
      if (req.file) {
        removeTrainerImageFile(getTrainerImagePath(req.file))
      }

      res.status(400).json({ message: 'Trainer name and role are required.' })
      return
    }

    if (!payload.imageUrl) {
      // #region debug-point B:trainer-post-missing-image
      reportTrainerDebug('B', '[DEBUG] Backend trainer create rejected because image missing.', {
        payload,
        hasFile: Boolean(req.file),
      })
      // #endregion
      res.status(400).json({ message: 'Trainer image is required.' })
      return
    }

    const trainer = await TrainerModel.create(payload)
    // #region debug-point B:trainer-post-success
    reportTrainerDebug('B', '[DEBUG] Backend trainer create succeeded.', {
      trainerId: trainer._id,
      imageUrl: trainer.imageUrl || '',
    })
    // #endregion
    res.status(201).json({ message: 'Trainer added successfully.', trainer })
  } catch (error) {
    // #region debug-point B:trainer-post-error
    reportTrainerDebug('B', '[DEBUG] Backend trainer create failed.', {
      message: error.message || 'Could not add trainer.',
      contentType: req.headers['content-type'] || '',
    })
    // #endregion
    if (req.file) {
      removeTrainerImageFile(getTrainerImagePath(req.file))
    }

    res.status(500).json({ message: error.message || 'Could not add trainer.' })
  }
})

app.put('/api/trainers/:id', async (req, res) => {
  try {
    await runTrainerUpload(req, res)

    const existingTrainer = await TrainerModel.findById(req.params.id)

    if (!existingTrainer) {
      if (req.file) {
        removeTrainerImageFile(getTrainerImagePath(req.file))
      }

      res.status(404).json({ message: 'Trainer not found.' })
      return
    }

    const updates = {
      name: req.body.name?.trim(),
      email: req.body.email?.trim().toLowerCase(),
      role: req.body.role?.trim(),
      specialty: req.body.specialty?.trim(),
      exp: req.body.exp?.trim(),
      shift: req.body.shift?.trim(),
      imageUrl:
        getTrainerImagePath(req.file) ||
        getSelectedTrainerImagePath(req.body.selectedImage) ||
        req.body.existingImageUrl?.trim() ||
        existingTrainer.imageUrl ||
        '',
    }

    if (!updates.name || !updates.role) {
      if (req.file) {
        removeTrainerImageFile(getTrainerImagePath(req.file))
      }

      res.status(400).json({ message: 'Trainer name and role are required.' })
      return
    }

    const trainer = await TrainerModel.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })

    if (req.file && existingTrainer.imageUrl && existingTrainer.imageUrl !== updates.imageUrl) {
      removeTrainerImageFile(existingTrainer.imageUrl)
    }

    res.json({ message: 'Trainer updated successfully.', trainer })
  } catch (error) {
    if (req.file) {
      removeTrainerImageFile(getTrainerImagePath(req.file))
    }

    res.status(500).json({ message: error.message || 'Could not update trainer.' })
  }
})

app.delete('/api/trainers/:id', async (req, res) => {
  try {
    const trainer = await TrainerModel.findByIdAndDelete(req.params.id)

    if (!trainer) {
      res.status(404).json({ message: 'Trainer not found.' })
      return
    }

    if (trainer.imageUrl) {
      removeTrainerImageFile(trainer.imageUrl)
    }

    res.json({ message: 'Trainer deleted successfully.' })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not delete trainer.' })
  }
})

app.get('/api/packages', async (req, res) => {
  try {
    const packages = await PackageModel.find().sort({ name: 1 })
    res.json({ packages })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not fetch packages.' })
  }
})

app.post('/api/packages', async (req, res) => {
  try {
    const payload = {
      name: req.body.name?.trim(),
      price: req.body.price?.trim(),
      detail: req.body.detail?.trim(),
    }

    if (!payload.name || !payload.price || !payload.detail) {
      res.status(400).json({ message: 'Package name, price, and detail are required.' })
      return
    }

    const duplicatePackage = await PackageModel.findOne({ name: payload.name })

    if (duplicatePackage) {
      res.status(409).json({ message: 'A package with this name already exists.' })
      return
    }

    const packageItem = await PackageModel.create(payload)
    res.status(201).json({ message: 'Package added successfully.', package: packageItem })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not add package.' })
  }
})

app.put('/api/packages/:id', async (req, res) => {
  try {
    const updates = {
      name: req.body.name?.trim(),
      price: req.body.price?.trim(),
      detail: req.body.detail?.trim(),
    }

    if (!updates.name || !updates.price || !updates.detail) {
      res.status(400).json({ message: 'Package name, price, and detail are required.' })
      return
    }

    const duplicatePackage = await PackageModel.findOne({
      name: updates.name,
      _id: { $ne: req.params.id },
    })

    if (duplicatePackage) {
      res.status(409).json({ message: 'Another package already uses this name.' })
      return
    }

    const packageItem = await PackageModel.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })

    if (!packageItem) {
      res.status(404).json({ message: 'Package not found.' })
      return
    }

    res.json({ message: 'Package updated successfully.', package: packageItem })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not update package.' })
  }
})

app.delete('/api/packages/:id', async (req, res) => {
  try {
    const packageItem = await PackageModel.findByIdAndDelete(req.params.id)

    if (!packageItem) {
      res.status(404).json({ message: 'Package not found.' })
      return
    }

    res.json({ message: 'Package deleted successfully.' })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not delete package.' })
  }
})

app.get('/api/members', async (req, res) => {
  try {
    const members = await MemberModel.find().sort({ joinedAt: -1, fullName: 1 })
    res.json({ members })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not fetch members.' })
  }
})

app.put('/api/members/:id', async (req, res) => {
  try {
    const updates = {
      fullName: req.body.fullName?.trim(),
      fatherName: req.body.fatherName?.trim(),
      dob: req.body.dob || '',
      email: req.body.email?.trim().toLowerCase(),
      password: req.body.password?.trim(),
      gender: req.body.gender || '',
      plan: req.body.plan || '',
      feeStatus: req.body.feeStatus || 'paid',
      status: req.body.status || 'active',
    }

    if (!updates.fullName || !updates.email || !updates.password || !updates.plan) {
      res.status(400).json({ message: 'Full name, email, password, and plan are required.' })
      return
    }

    const duplicateMember = await MemberModel.findOne({
      email: updates.email,
      _id: { $ne: req.params.id },
    })

    if (duplicateMember) {
      res.status(409).json({ message: 'Another member already uses this email address.' })
      return
    }

    const member = await MemberModel.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })

    if (!member) {
      res.status(404).json({ message: 'Member not found.' })
      return
    }

    res.json({ message: 'Member updated successfully.', member })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not update member.' })
  }
})

app.delete('/api/members/:id', async (req, res) => {
  try {
    const member = await MemberModel.findByIdAndDelete(req.params.id)

    if (!member) {
      res.status(404).json({ message: 'Member not found.' })
      return
    }

    res.json({ message: 'Member deleted successfully.' })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not delete member.' })
  }
})

app.get('/api/new-members', async (req, res) => {
  try {
    const requestedMembers = await NewMemberModel.find().sort({ requestedAt: -1 })
    res.json({ requestedMembers })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not fetch requested members.' })
  }
})

app.post('/api/new-members/:id/paid', async (req, res) => {
  try {
    const requestMember = await NewMemberModel.findById(req.params.id)

    if (!requestMember) {
      res.status(404).json({ message: 'Requested member not found.' })
      return
    }

    const memberData = {
      fullName: requestMember.fullName,
      fatherName: requestMember.fatherName,
      dob: requestMember.dob,
      email: requestMember.email,
      password: requestMember.password,
      gender: requestMember.gender,
      plan: requestMember.plan,
      feeStatus: 'paid',
      status: 'active',
    }

    const existingMember = await MemberModel.findOne({ email: requestMember.email })

    if (!existingMember) {
      await MemberModel.create(memberData)
    }

    await NewMemberModel.findByIdAndDelete(req.params.id)

    res.json({ message: 'Member marked as paid and moved to all members.' })
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not update member payment.' })
  }
})

async function startServer() {
  try {
    await connectDatabase()
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`)
    })
  } catch (error) {
    console.error('Server start failed:', error.message)
  }
}

startServer()
