import mongoose from 'mongoose'

const mongoUrl = 'mongodb://127.0.0.1:27017/shayan_fitness_club'

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return
  }

  await mongoose.connect(mongoUrl)
  console.log(`Connected to MongoDB at ${mongoUrl}`)
}

const adminSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, required: true, lowercase: true, trim: true },
    password: String,
    role: { type: String, default: 'admin' },
  },
  { versionKey: false },
)

const memberSchema = new mongoose.Schema(
  {
    fullName: String,
    fatherName: String,
    dob: String,
    email: { type: String, lowercase: true, trim: true },
    password: { type: String, trim: true },
    gender: String,
    plan: String,
    feeStatus: { type: String, default: 'paid' },
    status: { type: String, default: 'active' },
    joinedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
)

const newMemberSchema = new mongoose.Schema(
  {
    fullName: String,
    fatherName: String,
    dob: String,
    email: { type: String, lowercase: true, trim: true },
    password: { type: String, trim: true },
    gender: String,
    plan: String,
    feeStatus: { type: String, default: 'pending' },
    status: { type: String, default: 'requested' },
    requestedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
)

const trainerSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    role: String,
    specialty: String,
    exp: String,
    shift: String,
    imageUrl: String,
  },
  { versionKey: false },
)

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    price: { type: String, trim: true },
    detail: { type: String, trim: true },
  },
  { versionKey: false },
)

export const AdminModel = mongoose.models.admin || mongoose.model('admin', adminSchema, 'admin')
export const MemberModel =
  mongoose.models.members || mongoose.model('members', memberSchema, 'members')
export const NewMemberModel =
  mongoose.models.new_member || mongoose.model('new_member', newMemberSchema, 'new_member')
export const TrainerModel =
  mongoose.models.trainers || mongoose.model('trainers', trainerSchema, 'trainers')
export const PackageModel =
  mongoose.models.packages || mongoose.model('packages', packageSchema, 'packages')
