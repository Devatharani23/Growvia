
import mongoose from 'mongoose';

const opts = { timestamps: true };

// ======================================================
// USER MODEL
// ======================================================

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  targetRoles: [String],
  profilePhoto: { type: String, default: '' },
  phone: String,
  dateOfBirth: String,
  headline: String,
  summary: String,

  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'India' }
  },

  education: [{
    institution: String,
    degree: String,
    specialization: String,
    startYear: String,
    endYear: String,
    grade: String
  }],

  experience: [{
    company: String,
    role: String,
    employmentType: String,
    location: String,
    startDate: String,
    endDate: String,
    description: String
  }],

  certifications: [{
    name: String,
    issuer: String,
    issueDate: String,
    expiryDate: String,
    credentialUrl: String
  }],

  projects: [{
    name: String,
    description: String,
    technologies: [String],
    githubUrl: String,
    liveUrl: String
  }],

  links: {
    linkedin: String,
    github: String,
    portfolio: String
  },

  preferences: {
    preferredLocations: [String],
    employmentTypes: [String],
    workMode: String,
    expectedSalary: String
  },

  // Real profile skills. Demo loading will NOT overwrite these.
  skills: [{
    name: String,
    level: { type: String, default: 'Beginner' },
    target: { type: String, default: '' }
  }]

}, opts);


// ======================================================
// JOB MODEL
// ======================================================

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: String,
  employmentType: { type: String, default: 'Full-time' },
  experience: String,
  salary: String,
  description: String,
  requirements: [String],
  sourceUrl: String,
  deadline: Date,

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // Identifies records created by the demo loader.
  demoKey: {
    type: String,
    default: undefined
  }

}, opts);

jobSchema.index({ createdBy: 1, demoKey: 1 });


// ======================================================
// APPLICATION MODEL
// ======================================================

const applicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },

  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  },

  jobTitle: String,
  company: String,
  location: String,
  employmentType: String,

  status: {
    type: String,
    enum: [
      'Saved',
      'Applied',
      'Shortlisted',
      'Interview',
      'Rejected',
      'Selected'
    ],
    default: 'Applied'
  },

  recruiterName: String,
  recruiterEmail: String,

  appliedAt: {
    type: Date,
    default: Date.now
  },

  followUpAt: Date,
  interviewAt: Date,
  notes: String,
  resumeVersion: String,

  // Identifies records created by the demo loader.
  demoKey: {
    type: String,
    default: undefined
  }

}, opts);

applicationSchema.index({ user: 1, demoKey: 1 });


// ======================================================
// SKILL MODEL
// ======================================================

const skillSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },

  name: {
    type: String,
    required: true
  },

  level: {
    type: String,
    default: 'Beginner'
  },

  targetRole: String,

  priority: {
    type: String,
    default: 'Medium'
  },

  status: {
    type: String,
    default: 'Learning'
  },

  // Identifies records created by the demo loader.
  demoKey: {
    type: String,
    default: undefined
  }

}, opts);

skillSchema.index({ user: 1, demoKey: 1 });


// ======================================================
// INTERVIEW MODEL
// ======================================================

const interviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },

  company: String,
  role: String,
  round: String,
  scheduledAt: Date,
  questions: [String],
  experience: String,
  feedback: String,
  outcome: String,

  // Identifies records created by the demo loader.
  demoKey: {
    type: String,
    default: undefined
  }

}, opts);

interviewSchema.index({ user: 1, demoKey: 1 });


// ======================================================
// ROADMAP MODEL
// ======================================================

const roadmapSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },

  title: {
    type: String,
    required: true
  },

  category: String,
  dueDate: Date,

  status: {
    type: String,
    enum: [
      'Not started',
      'In progress',
      'Completed'
    ],
    default: 'Not started'
  },

  // Identifies records created by the demo loader.
  demoKey: {
    type: String,
    default: undefined
  }

}, opts);

roadmapSchema.index({ user: 1, demoKey: 1 });


// ======================================================
// EXPORT MODELS
// ======================================================

export const User = mongoose.model('User', userSchema);
export const Job = mongoose.model('Job', jobSchema);
export const Application = mongoose.model('Application', applicationSchema);
export const Skill = mongoose.model('Skill', skillSchema);
export const Interview = mongoose.model('Interview', interviewSchema);
export const Roadmap = mongoose.model('Roadmap', roadmapSchema);
