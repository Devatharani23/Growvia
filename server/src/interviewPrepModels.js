import mongoose from 'mongoose';

const opts = { timestamps: true };

const interviewQuestionSchema = new mongoose.Schema({
  // null means a shared question available to every user.
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  question: { type: String, required: true, trim: true, maxlength: 2000 },
  category: {
    type: String,
    enum: ['HR', 'Technical', 'Coding', 'Behavioural', 'Managerial', 'Company'],
    default: 'Technical'
  },
  role: { type: String, trim: true, default: 'General' },
  topic: { type: String, trim: true, default: '' },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
  type: { type: String, enum: ['Conceptual', 'Practical', 'Scenario', 'Coding'], default: 'Conceptual' },
  expectedConcepts: [{ type: String, trim: true }],
  explanation: {
  type: String,
  default: '',
  maxlength: 5000
},
sampleAnswer: {
  type: String,
  default: '',
  maxlength: 5000
},

  source: { type: String, enum: ['Built-in', 'User'], default: 'User' }
}, opts);

interviewQuestionSchema.index({ category: 1, role: 1, topic: 1, difficulty: 1 });

const interviewAnswerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  question: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewQuestion', default: null },
  questionText: { type: String, required: true, trim: true, maxlength: 2000 },
  role: { type: String, trim: true, default: '' },
  answer: { type: String, required: true, trim: true, maxlength: 10000 },
  star: {
    situation: { type: String, default: '' },
    task: { type: String, default: '' },
    action: { type: String, default: '' },
    result: { type: String, default: '' }
  },
  notes: { type: String, default: '', maxlength: 5000 },
  status: { type: String, enum: ['Needs practice', 'Improving', 'Ready'], default: 'Needs practice' }
}, opts);

const mockInterviewSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  role: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['HR', 'Technical', 'Coding', 'Behavioural', 'Mixed'],
    default: 'Mixed'
  },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
  status: { type: String, enum: ['In progress', 'Completed'], default: 'In progress' },
  questions: [{
    question: { type: String, required: true },
    topic: { type: String, default: '' },
    difficulty: { type: String, default: 'Intermediate' },
    answer: { type: String, default: '' },
    evaluation: {
      score: { type: Number, min: 0, max: 100, default: null },
      accuracy: { type: Number, min: 0, max: 100, default: null },
      clarity: { type: Number, min: 0, max: 100, default: null },
      completeness: { type: Number, min: 0, max: 100, default: null },
      feedback: { type: String, default: '' },
      strengths: [{ type: String }],
      improvements: [{ type: String }],
      idealAnswer: { type: String, default: '' },
      followUpQuestions: [{ type: String }]
    }
  }],
  overallScore: { type: Number, min: 0, max: 100, default: null },
  summary: { type: String, default: '' },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null }
}, opts);

const companyPreparationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: true, trim: true },
  role: { type: String, trim: true, default: '' },
  website: { type: String, trim: true, default: '' },
  researchNotes: { type: String, default: '', maxlength: 15000 },
  rounds: [{
    name: { type: String, required: true },
    topics: [{ type: String }],
    scheduledAt: { type: Date, default: null },
    notes: { type: String, default: '' }
  }],
  experiences: [{
    content: { type: String, required: true },
    date: { type: Date, default: Date.now }
  }]
}, opts);

export const InterviewQuestion = mongoose.model('InterviewQuestion', interviewQuestionSchema);
export const InterviewAnswer = mongoose.model('InterviewAnswer', interviewAnswerSchema);
export const MockInterviewSession = mongoose.model('MockInterviewSession', mockInterviewSessionSchema);
export const CompanyPreparation = mongoose.model('CompanyPreparation', companyPreparationSchema);
