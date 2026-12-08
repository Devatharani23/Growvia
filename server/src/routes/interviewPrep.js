import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  InterviewQuestion,
  InterviewAnswer,
  MockInterviewSession,
  CompanyPreparation
} from '../interviewPrepModels.js';

const router = Router();
router.use(protect);




const validEnum = (value, allowed, fallback) => allowed.includes(value) ? value : fallback;
const categories = ['HR', 'Technical', 'Coding', 'Behavioural', 'Managerial', 'Company'];
const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
const sessionCategories = ['HR', 'Technical', 'Coding', 'Behavioural', 'Mixed'];

function parseIndex(value, length) {
  const index = Number(value);
  return Number.isInteger(index) && index >= 0 && index < length ? index : -1;
}


// Built-in questions and local feedback keep mock interviews free to use.
const builtInQuestions = [
  {
    category: 'HR',
    topic: 'Introduction',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'Tell me about yourself and your background.',
    expectedConcepts: ['Education', 'Technical skills', 'Projects', 'Career goals'],
    explanation: 'The interviewer wants a concise overview of your education, relevant skills, practical experience and interest in the role.',
    sampleAnswer: 'Structure your response in four parts: your degree and academic background, your technical skills, one relevant project or internship, and the type of opportunity you are looking for.'
  },
  {
    category: 'HR',
    topic: 'Motivation',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'Why are you interested in this role?',
    expectedConcepts: ['Role understanding', 'Relevant skills', 'Career interests'],
    explanation: 'The interviewer wants to understand whether you know what the role involves and how it connects with your abilities and career interests.',
    sampleAnswer: 'Explain what interests you about the responsibilities, connect two or three relevant skills or projects, and describe what you hope to contribute and learn.'
  },
  {
    category: 'HR',
    topic: 'Career goals',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'What are your career goals for the next three years?',
    expectedConcepts: ['Learning', 'Skill development', 'Career growth'],
    explanation: 'The interviewer is assessing whether you have realistic professional goals and an interest in continuous learning.',
    sampleAnswer: 'Describe the technical skills you want to strengthen, the responsibilities you hope to handle independently, and how you want to grow as a professional.'
  },
  {
    category: 'Behavioural',
    topic: 'Problem solving',
    difficulty: 'Intermediate',
    type: 'Scenario',
    question: 'Describe a challenging problem you faced and how you handled it.',
    expectedConcepts: ['Problem identification', 'Analysis', 'Action', 'Result'],
    explanation: 'The interviewer wants evidence of your ability to understand problems, consider possible solutions and take responsibility.',
    sampleAnswer: 'Use STAR: Situation, Task, Action and Result. Explain the challenge, your responsibility, the steps you personally took and the outcome.'
  },
  {
    category: 'Behavioural',
    topic: 'Teamwork',
    difficulty: 'Intermediate',
    type: 'Scenario',
    question: 'Tell me about a time you worked with a team to complete a task.',
    expectedConcepts: ['Collaboration', 'Communication', 'Responsibility', 'Outcome'],
    explanation: 'The interviewer is evaluating how you communicate, coordinate responsibilities and contribute to a shared goal.',
    sampleAnswer: 'Describe the team task, your assigned responsibility, how you communicated with teammates, how you handled coordination and what the team achieved.'
  },
  {
    category: 'Behavioural',
    topic: 'Learning',
    difficulty: 'Beginner',
    type: 'Scenario',
    question: 'Describe a time you had to learn something new quickly.',
    expectedConcepts: ['Adaptability', 'Self-learning', 'Practice', 'Application'],
    explanation: 'The interviewer wants to understand how you approach unfamiliar topics and apply new knowledge.',
    sampleAnswer: 'Explain what you needed to learn, how you divided the topic into smaller parts, which resources or practice methods you used and how you applied the knowledge.'
  },
  {
    category: 'Technical',
    topic: 'JavaScript',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'What is the difference between let, const, and var in JavaScript?',
    expectedConcepts: ['Scope', 'Hoisting', 'Reassignment', 'Redeclaration'],
    explanation: 'The interviewer is checking your understanding of JavaScript variable declarations and their scope rules.',
    sampleAnswer: 'var is function-scoped and can be redeclared and reassigned. let is block-scoped and can be reassigned but not redeclared in the same scope. const is block-scoped and cannot be reassigned after initialization. var declarations are initialized as undefined during hoisting, while let and const remain in the temporal dead zone until initialization.'
  },
  {
    category: 'Technical',
    topic: 'JavaScript',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    question: 'Explain closures in JavaScript and give a practical use case.',
    expectedConcepts: ['Lexical scope', 'Inner function', 'Outer variables', 'Data privacy'],
    explanation: 'The interviewer wants to know whether you understand how functions retain access to variables from their lexical environment.',
    sampleAnswer: 'A closure occurs when a function remembers and can access variables from its outer lexical scope even after the outer function has finished executing. A practical use is maintaining private state inside a function.'
  },
  {
    category: 'Technical',
    topic: 'React',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'What are React components, props, and state?',
    expectedConcepts: ['Components', 'Props', 'State', 'Reusability'],
    explanation: 'The interviewer is checking your understanding of React component structure and how data flows through an application.',
    sampleAnswer: 'Components are reusable building blocks of a React interface. Props pass data from a parent component to a child component. State stores data that belongs to a component and can change over time, triggering a re-render when updated.'
  },
  {
    category: 'Technical',
    topic: 'React',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    question: 'What does useEffect do, and when would you use it?',
    expectedConcepts: ['Side effects', 'Dependency array', 'Cleanup', 'Component lifecycle'],
    explanation: 'The interviewer wants to assess your understanding of handling side effects in functional components.',
    sampleAnswer: 'useEffect is a React Hook used to synchronize a component with external systems, such as fetching data, setting up subscriptions or working with browser APIs. Its dependency array controls when the effect runs, and it can return a cleanup function.'
  },
  {
    category: 'Technical',
    topic: 'APIs',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'What is a REST API, and how does a frontend application use one?',
    expectedConcepts: ['HTTP methods', 'Endpoints', 'JSON', 'Client-server communication'],
    explanation: 'The interviewer is checking whether you understand how frontend and backend applications communicate.',
    sampleAnswer: 'A REST API exposes resources through URLs and uses HTTP methods such as GET, POST, PUT, PATCH and DELETE. A frontend can send requests using fetch or another HTTP client, receive responses such as JSON and display the returned data.'
  },
  {
    category: 'Technical',
    topic: 'Node.js',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    question: 'What is middleware in Express.js?',
    expectedConcepts: ['Request', 'Response', 'Next function', 'Request processing'],
    explanation: 'The interviewer wants to know whether you understand how middleware functions process requests in an Express application.',
    sampleAnswer: 'Middleware is a function that has access to the request, response and next function. It can execute code, modify the request or response, end the request-response cycle or pass control to the next middleware using next().'
  },
  {
    category: 'Technical',
    topic: 'SQL',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'What is the difference between a primary key and a foreign key?',
    expectedConcepts: ['Uniqueness', 'Referential integrity', 'Relationships', 'Constraints'],
    explanation: 'The interviewer is checking your understanding of relational database relationships and data integrity.',
    sampleAnswer: 'A primary key uniquely identifies each row in a table and cannot contain NULL values. A foreign key references a candidate or primary key in another table and helps maintain referential integrity between related records.'
  },
  {
    category: 'Technical',
    topic: 'Database',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    question: 'Explain the purpose of database indexing and one trade-off.',
    expectedConcepts: ['Query performance', 'Data retrieval', 'Index structure', 'Write overhead'],
    explanation: 'The interviewer wants to understand whether you know how indexes improve query performance and what costs they introduce.',
    sampleAnswer: 'An index is a data structure that helps the database locate records without scanning every row. It can speed up searches and sorting, but it requires additional storage and can make insert, update and delete operations slower because indexes must also be maintained.'
  },
  {
    category: 'Coding',
    topic: 'Problem solving',
    difficulty: 'Beginner',
    type: 'Coding',
    question: 'How would you find the largest number in an array?',
    expectedConcepts: ['Array traversal', 'Comparison', 'Maximum value', 'Time complexity'],
    explanation: 'The interviewer is assessing your ability to solve a basic array problem and explain your approach.',
    sampleAnswer: 'Initialize a variable with the first array element. Traverse the remaining elements and compare each one with the current maximum. Update the maximum whenever a larger value is found. The time complexity is O(n), with O(1) auxiliary space.'
  },
  {
    category: 'Coding',
    topic: 'Strings',
    difficulty: 'Beginner',
    type: 'Coding',
    question: 'How would you check whether a string is a palindrome?',
    expectedConcepts: ['String comparison', 'Reverse', 'Two pointers', 'Edge cases'],
    explanation: 'The interviewer wants to evaluate your string manipulation and logical problem-solving skills.',
    sampleAnswer: 'One approach is to compare the string with its reversed version. Another approach uses two pointers, one at each end, and compares characters while moving towards the centre. Mention whether spaces and letter case should be ignored.'
  },
  {
    category: 'Coding',
    topic: 'Arrays',
    difficulty: 'Intermediate',
    type: 'Coding',
    question: 'How would you remove duplicate values from an array?',
    expectedConcepts: ['Duplicate detection', 'Set', 'Array traversal', 'Time complexity'],
    explanation: 'The interviewer is checking your understanding of collections and efficient ways to identify repeated values.',
    sampleAnswer: 'In JavaScript, a Set stores unique values. You can create a Set from the array and convert it back into an array. For example: [...new Set(numbers)]. This preserves the first occurrence order for ordinary array values.'
  },
  {
    category: 'Company',
    topic: 'Research',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'What do you know about the company and the products or services it offers?',
    expectedConcepts: ['Company research', 'Products', 'Services', 'Role alignment'],
    explanation: 'The interviewer wants to see whether you researched the company and understand what it does.',
    sampleAnswer: 'Briefly explain the company’s main business, one or two products or services, its industry and why the role interests you. Use verified information from the company website and recent official announcements.'
  }
];

function buildMockQuestions(category, difficulty, count) {
  let pool = builtInQuestions.filter(q =>
    (category === 'Mixed' || q.category === category) &&
    (difficulty === 'Beginner' || q.difficulty === difficulty)
  );
  if (pool.length < count) pool = [...pool, ...builtInQuestions.filter(q => !pool.includes(q))];
  return pool.slice(0, count).map(q => ({ question: q.question, topic: q.topic, difficulty: q.difficulty }));
}

// Heuristic feedback checks answer structure, detail and examples. It does not verify factual correctness.
function evaluateAnswer(question, answer) {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const lower = answer.toLowerCase();
  const hasExample = /\b(for example|for instance|such as|example)\b/.test(lower);
  const hasStructure = /\b(first|second|finally|because|therefore|result|learned|action|task)\b/.test(lower);
  const hasDetail = /\b(function|component|state|props|database|api|query|test|bug|array|object|algorithm|performance)\b/.test(lower);
  const terms = question.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  const relevance = Math.min(15, terms.filter(w => lower.includes(w)).length * 5);
  const score = Math.max(10, Math.min(100, Math.min(35, Math.round(words.length / 2)) + (hasExample ? 20 : 0) + (hasStructure ? 15 : 0) + (hasDetail ? 15 : 0) + relevance));
  const strengths = [], improvements = [];
  if (words.length >= 40) strengths.push('You provided a reasonably developed response.');
  else improvements.push('Add more explanation so the interviewer can follow your reasoning.');
  if (hasExample) strengths.push('You included an example or practical reference.');
  else improvements.push('Support your explanation with a specific example.');
  if (hasStructure) strengths.push('Your answer has some logical structure.');
  else improvements.push('Organise the answer into clear steps.');
  if (hasDetail) strengths.push('You included relevant technical terminology.');
  else improvements.push('Mention relevant concepts, tools, or technical details and explain them.');
  return {
    score, accuracy: Math.round(score * 0.9),
    clarity: Math.min(100, (words.length >= 25 ? 70 : 35) + (hasStructure ? 20 : 0)),
    completeness: Math.min(100, (words.length >= 50 ? 65 : words.length >= 25 ? 45 : 20) + (hasExample ? 20 : 0) + (hasStructure ? 15 : 0)),
    feedback: score >= 75 ? 'Your answer has a useful level of detail. Review the improvement points and make it more precise.' : score >= 45 ? 'You have a starting point, but the answer needs clearer reasoning and a concrete example.' : 'Your answer needs more supporting detail. Build it step by step and explain your reasoning.',
    strengths, improvements,
    idealAnswer: 'Use this practice structure: (1) answer directly, (2) explain the concept or situation, (3) give a specific example, and (4) describe the outcome or what you learned. This is a framework, not a factual model answer.',
    followUpQuestions: ['Can you explain your reasoning in more detail?', 'Can you share a practical example?']
  };
}


// QUESTION BANK
router.get('/questions', async (req, res) => {
  // Fetch shared and user-created questions from MongoDB
  const databaseQuestions = await InterviewQuestion.find({
    $or: [{ user: null }, { user: req.userId }]
  })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  // Add consistent fields to built-in questions
const defaultQuestions = builtInQuestions.map((q, index) => ({
  _id: `builtin-${index + 1}`,
  ...q,
  role: 'General',
  source: 'Built-in'
}));

  // Combine built-in and database questions
  let questions = [...defaultQuestions, ...databaseQuestions];

  // Apply category filter
  if (req.query.category) {
    questions = questions.filter(q =>
      q.category === req.query.category
    );
  }

  // Apply difficulty filter
  if (req.query.difficulty) {
    questions = questions.filter(q =>
      q.difficulty === req.query.difficulty
    );
  }

  // Apply role filter
  if (req.query.role) {
    const role = String(req.query.role).trim().toLowerCase();

    questions = questions.filter(q =>
      !q.role ||
      q.role.toLowerCase() === 'general' ||
      q.role.toLowerCase().includes(role)
    );
  }

  // Apply topic filter
  if (req.query.topic) {
    const topic = String(req.query.topic).trim().toLowerCase();

    questions = questions.filter(q =>
      String(q.topic || '').toLowerCase().includes(topic)
    );
  }

  // Apply search filter
  if (req.query.search) {
    const search = String(req.query.search).trim().toLowerCase();

    questions = questions.filter(q =>
      [
        q.question,
        q.topic,
        q.category,
        q.role
      ].some(value =>
        String(value || '').toLowerCase().includes(search)
      )
    );
  }

  res.json(questions);
});

router.post('/questions', async (req, res) => {
const {
  question,
  category,
  role,
  topic,
  difficulty,
  type,
  expectedConcepts,
  explanation,
  sampleAnswer
} = req.body;

if (!question?.trim()) return res.status(400).json({ message: 'Question is required.' });

  const item = await InterviewQuestion.create({
    user: req.userId,
    question: question.trim(),
    category: validEnum(category, categories, 'Technical'),
    role: String(role || 'General').slice(0, 100),
    topic: String(topic || '').slice(0, 100),
    difficulty: validEnum(difficulty, difficulties, 'Intermediate'),
    type: ['Conceptual', 'Practical', 'Scenario', 'Coding'].includes(type) ? type : 'Conceptual',
    expectedConcepts: Array.isArray(expectedConcepts)
    ? expectedConcepts.slice(0, 20).map(x => String(x).slice(0, 120))
    : [],

    explanation: String(explanation || '').slice(0, 5000),
    sampleAnswer: String(sampleAnswer || '').slice(0, 5000),

source: 'User'
  });
  res.status(201).json(item);
});

// PERSONAL ANSWERS
router.get('/answers', async (req, res) => {
  const answers = await InterviewAnswer.find({ user: req.userId }).sort({ updatedAt: -1 }).limit(200);
  res.json(answers);
});

router.post('/answers', async (req, res) => {
  const { question, questionText, role, answer, star, notes, status } = req.body;
  if (!questionText?.trim() || !answer?.trim()) {
    return res.status(400).json({ message: 'Question and answer are required.' });
  }
  const item = await InterviewAnswer.create({
    user: req.userId,
    question: question || null,
    questionText: questionText.trim(),
    role: String(role || '').slice(0, 100),
    answer: answer.trim(),
    star: star || {},
    notes: String(notes || '').slice(0, 5000),
    status: ['Needs practice', 'Improving', 'Ready'].includes(status) ? status : 'Needs practice'
  });
  res.status(201).json(item);
});

router.patch('/answers/:id', async (req, res) => {
  const item = await InterviewAnswer.findOne({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: 'Saved answer not found.' });

  for (const field of ['answer', 'role', 'star', 'notes', 'status']) {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  }
  if (req.body.status && !['Needs practice', 'Improving', 'Ready'].includes(req.body.status)) {
    return res.status(400).json({ message: 'Invalid answer status.' });
  }
  await item.save();
  res.json(item);
});

router.delete('/answers/:id', async (req, res) => {
  const item = await InterviewAnswer.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: 'Saved answer not found.' });
  res.json({ success: true });
});

// MOCK INTERVIEWS
router.get('/sessions', async (req, res) => {
  const sessions = await MockInterviewSession.find({ user: req.userId })
    .select('-questions.answer -questions.evaluation.idealAnswer')
    .sort({ createdAt: -1 }).limit(100);
  res.json(sessions);
});

router.get('/sessions/:id', async (req, res) => {
  const session = await MockInterviewSession.findOne({ _id: req.params.id, user: req.userId });
  if (!session) return res.status(404).json({ message: 'Mock interview session not found.' });
  res.json(session);
});

router.post('/sessions', async (req, res) => {
  const role = String(req.body.role || '').trim().slice(0, 100);
  if (!role) return res.status(400).json({ message: 'Select a target role.' });
  const category = validEnum(req.body.category, sessionCategories, 'Mixed');
  const difficulty = validEnum(req.body.difficulty, difficulties, 'Intermediate');
  const count = Math.min(10, Math.max(3, Number(req.body.questionCount) || 5));
  const questions = buildMockQuestions(category, difficulty, count);
  const session = await MockInterviewSession.create({ user: req.userId, role, category, difficulty, questions });
  res.status(201).json(session);
});

// Evaluate one answer and optionally generate follow-up questions.
router.post('/sessions/:id/answer', async (req, res) => {
  const session = await MockInterviewSession.findOne({ _id: req.params.id, user: req.userId });
  if (!session) return res.status(404).json({ message: 'Mock interview session not found.' });
  if (session.status === 'Completed') return res.status(400).json({ message: 'This session is already completed.' });
  const index = parseIndex(req.body.questionIndex, session.questions.length);
  const answer = String(req.body.answer || '').trim();
  if (index < 0) return res.status(400).json({ message: 'A valid questionIndex is required.' });
  if (!answer) return res.status(400).json({ message: 'Please submit an answer.' });
  if (answer.length > 10000) return res.status(400).json({ message: 'Answer must be 10,000 characters or fewer.' });
  const target = session.questions[index];
  target.answer = answer;
  target.evaluation = evaluateAnswer(target.question, answer);
  await session.save();
  res.json({ session, evaluation: target.evaluation });
});

router.post('/sessions/:id/complete', async (req, res) => {
  const session = await MockInterviewSession.findOne({ _id: req.params.id, user: req.userId });
  if (!session) return res.status(404).json({ message: 'Mock interview session not found.' });
  const evaluated = session.questions.filter(q => Number.isFinite(q.evaluation?.score));
  if (!evaluated.length) return res.status(400).json({ message: 'Answer at least one question before completing the session.' });
  session.overallScore = Math.round(evaluated.reduce((sum, q) => sum + q.evaluation.score, 0) / evaluated.length);
  session.status = 'Completed';
  session.completedAt = new Date();
  const strengths = [...new Set(evaluated.flatMap(q => q.evaluation.strengths || []))].slice(0, 3);
  const improvements = [...new Set(evaluated.flatMap(q => q.evaluation.improvements || []))].slice(0, 3);
  const summary = session.overallScore >= 75 ? 'You demonstrated a solid practice performance. Keep refining technical accuracy and examples.' : session.overallScore >= 45 ? 'You have a foundation to build on. Focus on clearer explanations and practical examples.' : 'Use this session as a baseline. Practise the fundamentals and build answers with a clear structure.';
  session.summary = [summary, `Questions evaluated: ${evaluated.length} of ${session.questions.length}.`, `Strengths: ${strengths.join(' ') || 'Continue practising clear explanations.'}`, `Next steps: ${improvements.join(' ') || 'Practise consistently and review your answers.'}`].join('\n').slice(0, 5000);
  await session.save();
  res.json(session);
});

// COMPANY PREPARATION
router.get('/companies', async (req, res) => {
  const items = await CompanyPreparation.find({ user: req.userId }).sort({ updatedAt: -1 }).limit(100);
  res.json(items);
});

router.post('/companies', async (req, res) => {
  const company = String(req.body.company || '').trim();
  if (!company) return res.status(400).json({ message: 'Company name is required.' });

  const item = await CompanyPreparation.create({
    user: req.userId,
    company,
    role: String(req.body.role || '').slice(0, 100),
    website: String(req.body.website || '').slice(0, 500),
    researchNotes: String(req.body.researchNotes || '').slice(0, 15000),
    rounds: Array.isArray(req.body.rounds) ? req.body.rounds.slice(0, 15) : [],
    experiences: Array.isArray(req.body.experiences) ? req.body.experiences.slice(0, 30) : []
  });
  res.status(201).json(item);
});

router.patch('/companies/:id', async (req, res) => {
  const item = await CompanyPreparation.findOne({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: 'Company preparation record not found.' });

  for (const field of ['company', 'role', 'website', 'researchNotes', 'rounds', 'experiences']) {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  }
  await item.save();
  res.json(item);
});

router.delete('/companies/:id', async (req, res) => {
  const item = await CompanyPreparation.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: 'Company preparation record not found.' });
  res.json({ success: true });
});

export default router;