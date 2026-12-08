
import { Router } from 'express';
import multer from 'multer';
import { randomUUID, createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import { protect } from '../middleware/auth.js';
import {
  User,
  Job,
  Application,
  Skill,
  Interview,
  Roadmap
} from '../models.js';

const router = Router();
router.use(protect);

// ======================================================
// FILE UPLOAD CONFIGURATION
// ======================================================

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ].includes(file.mimetype);

    cb(
      allowed ? null : new Error('Only PDF and DOCX files are supported.'),
      allowed
    );
  }
});

const owned = (Model, id, userId) =>
  Model.findOne({ _id: id, user: userId });

// ======================================================
// RESUMEIQ: TECHNICAL SKILL LIBRARY
// ======================================================

const resumeSkillLibrary = {
  Programming: [
    'Python',
    'Java',
    'JavaScript',
    'TypeScript',
    'C',
    'C++',
    'C#',
    'PHP'
  ],

  Frontend: [
    'HTML',
    'CSS',
    'React',
    'Angular',
    'Vue.js',
    'Bootstrap',
    'Tailwind CSS',
    'Next.js'
  ],

  Backend: [
    'Node.js',
    'Express.js',
    'Django',
    'Flask',
    'Spring Boot',
    'REST API',
    'GraphQL'
  ],

  Database: [
    'SQL',
    'MySQL',
    'PostgreSQL',
    'MongoDB',
    'Firebase',
    'Redis',
    'SQLite'
  ],

  Tools: [
    'Git',
    'GitHub',
    'Docker',
    'Postman',
    'Jira',
    'VS Code',
    'Linux'
  ],

  DataAndAI: [
    'NumPy',
    'Pandas',
    'Scikit-learn',
    'TensorFlow',
    'PyTorch',
    'Machine Learning',
    'Data Analysis',
    'Excel'
  ],

  Testing: [
    'Manual Testing',
    'Automation Testing',
    'Selenium',
    'Jest',
    'Cypress',
    'JUnit'
  ]
};

// ======================================================
// RESUMEIQ: SECTION LIBRARY
// ======================================================

const resumeSections = {
  Education: [
    'education',
    'academic background',
    'academic qualifications'
  ],

  Experience: [
    'experience',
    'work experience',
    'professional experience',
    'employment history'
  ],

  Projects: [
    'projects',
    'personal projects',
    'academic projects'
  ],

  Skills: [
    'skills',
    'technical skills',
    'core competencies'
  ],

  Certifications: [
    'certifications',
    'certificates',
    'licenses'
  ],

  Summary: [
    'summary',
    'professional summary',
    'profile',
    'career objective'
  ],

  Achievements: [
    'achievements',
    'awards',
    'accomplishments'
  ],

  Internships: [
    'internships',
    'internship experience'
  ],

  Contact: [
    'contact',
    'contact information'
  ]
};

// ======================================================
// RESUMEIQ: ROLE-BASED REQUIREMENTS
// ======================================================

const resumeRoleProfiles = {
  'Junior Python Developer': {
    aliases: [
      'python developer',
      'python programmer'
    ],

    requiredSkills: [
      'Python',
      'SQL',
      'Git'
    ],

    preferredSkills: [
      'Django',
      'Flask',
      'REST API',
      'PostgreSQL',
      'MySQL',
      'NumPy',
      'Pandas'
    ],

    keywords: [
      'backend development',
      'database',
      'api integration',
      'debugging',
      'automation',
      'object oriented programming'
    ],

    projectEvidence: [
      'python application',
      'backend project',
      'database integration',
      'automation project',
      'api project'
    ]
  },

  'Full Stack Developer': {
    aliases: [
      'fullstack developer',
      'full stack engineer'
    ],

    requiredSkills: [
      'JavaScript',
      'React',
      'Node.js',
      'Express.js',
      'MongoDB',
      'SQL',
      'HTML',
      'CSS',
      'REST API',
      'Git'
    ],

    preferredSkills: [
      'TypeScript',
      'PostgreSQL',
      'Docker',
      'Firebase',
      'Next.js',
      'Tailwind CSS'
    ],

    keywords: [
      'frontend development',
      'backend development',
      'api integration',
      'database design',
      'responsive design',
      'authentication',
      'deployment'
    ],

    projectEvidence: [
      'full stack application',
      'web application',
      'frontend and backend',
      'database integration',
      'rest api integration'
    ]
  },

  'Frontend Developer': {
    aliases: [
      'front end developer',
      'ui developer',
      'react developer'
    ],

    requiredSkills: [
      'HTML',
      'CSS',
      'JavaScript',
      'React',
      'Git'
    ],

    preferredSkills: [
      'TypeScript',
      'Bootstrap',
      'Tailwind CSS',
      'Next.js',
      'Angular',
      'Vue.js'
    ],

    keywords: [
      'responsive design',
      'user interface',
      'component development',
      'api integration',
      'accessibility',
      'cross browser compatibility'
    ],

    projectEvidence: [
      'frontend application',
      'responsive website',
      'react application',
      'user interface',
      'web interface'
    ]
  },

  'Backend Developer': {
    aliases: [
      'back end developer',
      'server side developer'
    ],

    requiredSkills: [
      'JavaScript',
      'Node.js',
      'Express.js',
      'SQL',
      'MongoDB',
      'REST API',
      'Git'
    ],

    preferredSkills: [
      'Python',
      'Java',
      'PostgreSQL',
      'Docker',
      'Redis',
      'GraphQL'
    ],

    keywords: [
      'server side development',
      'api development',
      'database management',
      'authentication',
      'error handling',
      'data validation'
    ],

    projectEvidence: [
      'backend application',
      'api development',
      'database management',
      'server application'
    ]
  },

  'Java Developer': {
    aliases: [
      'java programmer',
      'junior java developer'
    ],

    requiredSkills: [
      'Java',
      'SQL',
      'Git'
    ],

    preferredSkills: [
      'Spring Boot',
      'MySQL',
      'PostgreSQL',
      'REST API',
      'JUnit',
      'Docker'
    ],

    keywords: [
      'object oriented programming',
      'data structures',
      'backend development',
      'database connectivity',
      'exception handling'
    ],

    projectEvidence: [
      'java application',
      'backend project',
      'database application',
      'spring boot application'
    ]
  },

  'Data Analyst': {
    aliases: [
      'junior data analyst',
      'business data analyst'
    ],

    requiredSkills: [
      'SQL',
      'Excel',
      'Python',
      'Data Analysis'
    ],

    preferredSkills: [
      'Pandas',
      'NumPy',
      'Power BI',
      'Tableau',
      'PostgreSQL'
    ],

    keywords: [
      'data cleaning',
      'data visualization',
      'reporting',
      'data interpretation',
      'dashboard',
      'statistical analysis'
    ],

    projectEvidence: [
      'data analysis project',
      'data visualization',
      'dashboard project',
      'data cleaning'
    ]
  },

  'AI/ML Engineer': {
    aliases: [
      'ai engineer',
      'machine learning engineer',
      'ml engineer'
    ],

    requiredSkills: [
      'Python',
      'NumPy',
      'Pandas',
      'Scikit-learn',
      'Machine Learning'
    ],

    preferredSkills: [
      'TensorFlow',
      'PyTorch',
      'SQL',
      'Data Analysis'
    ],

    keywords: [
      'model training',
      'model evaluation',
      'feature engineering',
      'data preprocessing',
      'prediction',
      'classification'
    ],

    projectEvidence: [
      'machine learning project',
      'prediction model',
      'classification model',
      'data preprocessing'
    ]
  },

  'Software Tester / QA Engineer': {
    aliases: [
      'software tester',
      'qa engineer',
      'quality assurance tester'
    ],

    requiredSkills: [
      'Manual Testing',
      'SQL',
      'Postman',
      'Git'
    ],

    preferredSkills: [
      'Automation Testing',
      'Selenium',
      'Jest',
      'Cypress',
      'JUnit'
    ],

    keywords: [
      'test cases',
      'test scenarios',
      'bug reporting',
      'defect tracking',
      'regression testing',
      'functional testing',
      'api testing'
    ],

    projectEvidence: [
      'testing project',
      'test automation',
      'api testing',
      'test case execution'
    ]
  }
};

// ======================================================
// RESUMEIQ: HELPER FUNCTIONS
// ======================================================

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(text, term) {
  const pattern = new RegExp(
    `(^|[^a-z0-9+#.])${escapeRegex(term)}(?=$|[^a-z0-9+#.])`,
    'i'
  );

  return pattern.test(text);
}

function detectResumeSections(text) {
  const lines = text.toLowerCase().split(/\r?\n/);

  return Object.entries(resumeSections).map(([name, aliases]) => {
    const found = lines.some(line => {
      const heading = line.trim().replace(/[:|]/g, '');

      return aliases.some(alias =>
        heading === alias || heading.startsWith(alias + ' ')
      );
    });

    return { name, found };
  });
}

function detectResumeSkills(text) {
  const detected = {};

  for (const [category, skills] of Object.entries(resumeSkillLibrary)) {
    detected[category] = skills.filter(skill =>
      containsTerm(text, skill)
    );
  }

  return detected;
}

function analyzeContactDetails(text) {
  return {
    email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text),

    phone: /(?:\+91[\s-]?)?[6-9]\d{9}/.test(text),

    linkedin: /linkedin\.com\/in\//i.test(text),

    github: /github\.com\//i.test(text)
  };
}

function findResumeRole(targetRole) {
  const normalized = targetRole
    .toLowerCase()
    .trim()
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ');

  for (const [role, profile] of Object.entries(resumeRoleProfiles)) {
    const names = [role, ...profile.aliases];

    const matched = names.some(name =>
      name.toLowerCase()
        .replace(/[._-]+/g, ' ')
        .replace(/\s+/g, ' ') === normalized
    );

    if (matched) {
      return {
        role,
        ...profile
      };
    }
  }

  return null;
}

function findEvidenceSections(text) {
  const lines = text.split(/\r?\n/);

  const result = {
    projects: '',
    experience: ''
  };

  let currentSection = '';

  const sectionAliases = {
    projects: resumeSections.Projects,
    experience: [
      ...resumeSections.Experience,
      ...resumeSections.Internships
    ]
  };

  for (const line of lines) {
    const normalized = line.toLowerCase().trim();

    let detectedSection = '';

    for (const [section, aliases] of Object.entries(sectionAliases)) {
      if (aliases.some(alias =>
        normalized.replace(/[:|]/g, '') === alias
      )) {
        detectedSection = section;
        break;
      }
    }

    if (detectedSection) {
      currentSection = detectedSection;
      continue;
    }

    if (Object.values(sectionAliases).flat().some(alias =>
      normalized.replace(/[:|]/g, '') === alias
    )) {
      currentSection = '';
    }

    if (currentSection) {
      result[currentSection] += ` ${line}`;
    }
  }

  return result;
}

// ======================================================
// RESUMEIQ: ROLE ANALYSIS
// ======================================================

function analyzeRoleFit(text, roleProfile) {
  const skillsByCategory = detectResumeSkills(text);

  const detectedSkills = Object.values(skillsByCategory).flat();

  const evidenceSections = findEvidenceSections(text);

  const projectText = evidenceSections.projects.toLowerCase();
  const experienceText = evidenceSections.experience.toLowerCase();

  const matchedRequiredSkills = roleProfile.requiredSkills.filter(skill =>
    detectedSkills.some(item =>
      item.toLowerCase() === skill.toLowerCase()
    )
  );

  const missingRequiredSkills = roleProfile.requiredSkills.filter(skill =>
    !matchedRequiredSkills.some(item =>
      item.toLowerCase() === skill.toLowerCase()
    )
  );

  const matchedPreferredSkills = roleProfile.preferredSkills.filter(skill =>
    detectedSkills.some(item =>
      item.toLowerCase() === skill.toLowerCase()
    )
  );

  const missingPreferredSkills = roleProfile.preferredSkills.filter(skill =>
    !matchedPreferredSkills.some(item =>
      item.toLowerCase() === skill.toLowerCase()
    )
  );

  const skillEvidence = detectedSkills.map(skill => ({
    skill,

    mentionedInResume: true,

    foundInProjects: containsTerm(projectText, skill),

    foundInExperience: containsTerm(experienceText, skill),

    evidenceLevel:
      containsTerm(projectText, skill) ||
      containsTerm(experienceText, skill)
        ? 'Contextual evidence found'
        : 'Mentioned without project or experience evidence'
  }));

  const matchedKeywords = roleProfile.keywords.filter(keyword =>
    containsTerm(text, keyword)
  );

  const missingKeywords = roleProfile.keywords.filter(keyword =>
    !matchedKeywords.includes(keyword)
  );

  const matchedProjectEvidence = roleProfile.projectEvidence.filter(term =>
    containsTerm(projectText, term)
  );

  const requiredSkillCoverage = roleProfile.requiredSkills.length
    ? Math.round(
        (matchedRequiredSkills.length /
          roleProfile.requiredSkills.length) * 100
      )
    : 0;

  const preferredSkillCoverage = roleProfile.preferredSkills.length
    ? Math.round(
        (matchedPreferredSkills.length /
          roleProfile.preferredSkills.length) * 100
      )
    : 0;

  const keywordCoverage = roleProfile.keywords.length
    ? Math.round(
        (matchedKeywords.length /
          roleProfile.keywords.length) * 100
      )
    : 0;

  const projectEvidenceCoverage = roleProfile.projectEvidence.length
    ? Math.round(
        (matchedProjectEvidence.length /
          roleProfile.projectEvidence.length) * 100
      )
    : 0;

  return {
    role: roleProfile.role,

    requiredSkills: roleProfile.requiredSkills,
    matchedRequiredSkills,
    missingRequiredSkills,

    preferredSkills: roleProfile.preferredSkills,
    matchedPreferredSkills,
    missingPreferredSkills,

    requiredSkillCoverage,
    preferredSkillCoverage,

    roleKeywords: roleProfile.keywords,
    matchedKeywords,
    missingKeywords,
    keywordCoverage,

    projectEvidence: roleProfile.projectEvidence,
    matchedProjectEvidence,
    projectEvidenceCoverage,

    skillEvidence,

    evidenceSummary: {
      totalDetectedSkills: detectedSkills.length,

      skillsWithProjectOrExperienceEvidence:
        skillEvidence.filter(item =>
          item.foundInProjects || item.foundInExperience
        ).length,

      skillsMentionedWithoutContext:
        skillEvidence.filter(item =>
          !item.foundInProjects && !item.foundInExperience
        ).length
    },

    note: 'Skill and keyword matches are based on extracted resume text. Contextual evidence indicates where a skill appears, not verified proficiency.'
  };
}

// ======================================================
// RESUMEIQ: RECOMMENDATIONS
// ======================================================

function generateResumeRecommendations({
  contact,
  sectionsFound,
  missingRequiredSkills,
  missingKeywords,
  roleAnalysis,
  wordCount,
  bulletPoints
}) {
  const recommendations = [];

  if (!contact.email) {
    recommendations.push({
      category: 'Contact',
      priority: 'High',
      message: 'Add a professional email address.'
    });
  }

  if (!contact.phone) {
    recommendations.push({
      category: 'Contact',
      priority: 'High',
      message: 'Add a reachable phone number.'
    });
  }

  if (!contact.linkedin) {
    recommendations.push({
      category: 'Contact',
      priority: 'Medium',
      message: 'Consider adding your LinkedIn profile.'
    });
  }

  if (!sectionsFound.includes('Education')) {
    recommendations.push({
      category: 'Structure',
      priority: 'High',
      message: 'Add an Education section.'
    });
  }

  if (!sectionsFound.includes('Projects')) {
    recommendations.push({
      category: 'Projects',
      priority: 'High',
      message: 'Add relevant academic or personal projects for your target role.'
    });
  }

  if (!sectionsFound.includes('Skills')) {
    recommendations.push({
      category: 'Structure',
      priority: 'High',
      message: 'Add a dedicated technical skills section.'
    });
  }

  if (!sectionsFound.includes('Summary')) {
    recommendations.push({
      category: 'Content',
      priority: 'Low',
      message: 'Consider adding a short professional summary tailored to your target role.'
    });
  }

  if (wordCount < 150) {
    recommendations.push({
      category: 'Content',
      priority: 'Medium',
      message: 'Your resume contains limited text. Check whether important projects, education and skills are missing.'
    });
  }

  if (wordCount > 900) {
    recommendations.push({
      category: 'Content',
      priority: 'Medium',
      message: 'Review your resume for repetitive or less relevant content.'
    });
  }

  if (bulletPoints.length === 0) {
    recommendations.push({
      category: 'Readability',
      priority: 'Medium',
      message: 'Use concise bullet points to describe your contributions and achievements.'
    });
  }

  if (missingRequiredSkills.length > 0) {
    recommendations.push({
      category: 'Role Skills',
      priority: 'High',
      message: `The following target-role skills were not detected: ${missingRequiredSkills.join(', ')}. Add them only if you genuinely have these skills.`
    });
  }

  if (missingKeywords.length > 0) {
    recommendations.push({
      category: 'Role Keywords',
      priority: 'Medium',
      message: `Consider demonstrating relevant experience with these role keywords where accurate: ${missingKeywords.join(', ')}.`
    });
  }

  if (
    roleAnalysis.evidenceSummary.skillsMentionedWithoutContext > 0
  ) {
    recommendations.push({
      category: 'Evidence',
      priority: 'Medium',
      message: 'Some skills appear without project or experience context. Demonstrate how you used them through genuine examples.'
    });
  }

  if (
    roleAnalysis.projectEvidenceCoverage === 0 &&
    sectionsFound.includes('Projects')
  ) {
    recommendations.push({
      category: 'Projects',
      priority: 'Medium',
      message: 'Your projects section was detected, but the role-specific project evidence phrases were not found. Describe your actual technical contributions more clearly.'
    });
  }

  return recommendations;
}

// ======================================================
// PROFILE ROUTES
// ======================================================

router.get('/me', async (req, res) => {
  res.json(
    await User.findById(req.userId).select('-passwordHash')
  );
});

router.patch('/me', async (req, res) => {
  const allowed = [
    'name',
    'phone',
    'dateOfBirth',
    'headline',
    'summary',
    'address',
    'education',
    'experience',
    'certifications',
    'projects',
    'skills',
    'targetRoles',
    'links',
    'preferences'
  ];

  const updates = Object.fromEntries(
    allowed
      .filter(key => req.body[key] !== undefined)
      .map(key => [key, req.body[key]])
  );

  const user = await User.findByIdAndUpdate(
    req.userId,
    { $set: updates },
    { new: true, runValidators: true }
  ).select('-passwordHash');

  res.json(user);
});

// ======================================================
// PROFILE PHOTO UPLOAD
// ======================================================

const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },

  fileFilter: (_req, file, cb) => {
    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ].includes(file.mimetype);

    cb(
      allowed ? null : new Error('Upload a JPG, PNG or WEBP profile photo.'),
      allowed
    );
  }
});

router.post('/me/photo', photoUpload.single('photo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: 'Choose a profile photo first.'
    });
  }

  const ext = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
  }[req.file.mimetype];

  const filename = `${req.userId}-${randomUUID()}${ext}`;

  const directory = path.resolve('uploads');

  await writeFile(
    path.join(directory, filename),
    req.file.buffer
  );

  const user = await User.findByIdAndUpdate(
    req.userId,
    { $set: { profilePhoto: `/uploads/${filename}` } },
    { new: true }
  ).select('-passwordHash');

  res.json(user);
});

// ======================================================
// JOB ROUTES
// ======================================================

router.get('/jobs', async (req, res) => {
  const q = {};

  if (req.query.search) {
    q.$or = ['title', 'company', 'location'].map(k => ({
      [k]: {
        $regex: req.query.search,
        $options: 'i'
      }
    }));
  }

  if (req.query.type && req.query.type !== 'All') {
    q.employmentType = req.query.type;
  }

  if (req.query.location) {
    q.location = {
      $regex: req.query.location,
      $options: 'i'
    };
  }

  res.json(
    await Job.find(q).sort({ createdAt: -1 }).limit(100)
  );
});

router.post('/jobs', async (req, res) => {
  res.status(201).json(
    await Job.create({
      ...req.body,
      createdBy: req.userId
    })
  );
});

router.post('/jobs/:id/save', async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return res.status(404).json({
      message: 'Job not found'
    });
  }

  const app = await Application.findOneAndUpdate(
    {
      user: req.userId,
      job: job._id
    },
    {
      $setOnInsert: {
        user: req.userId,
        job: job._id,
        jobTitle: job.title,
        company: job.company,
        location: job.location,
        employmentType: job.employmentType,
        status: 'Saved'
      }
    },
    {
      upsert: true,
      new: true
    }
  );

  res.json(app);
});

// ======================================================
// JOB ELIGIBILITY CHECKER
// ======================================================

router.post('/jobs/:id/eligibility', async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return res.status(404).json({
      message: 'Job not found'
    });
  }

  const user = await User.findById(req.userId);

  const candidateSkills = new Set(
    (user.skills || []).map(s => s.name.toLowerCase())
  );

  const required = job.requirements || [];

  const matched = required.filter(skill =>
    candidateSkills.has(skill.toLowerCase())
  );

  const missing = required.filter(skill =>
    !candidateSkills.has(skill.toLowerCase())
  );

  const ratio = required.length
    ? matched.length / required.length
    : 1;

  res.json({
    status:
      ratio >= 0.75
        ? 'Eligible'
        : ratio >= 0.4
          ? 'Partially Eligible'
          : 'Not Eligible',

    matched,
    missing,

    explanation: required.length
      ? `${matched.length} of ${required.length} listed skills match your profile. This is a skills-only estimate; verify degree, experience and mandatory criteria separately.`
      : 'This job has no structured skill requirements to compare.'
  });
});

// ======================================================
// APPLICATION ROUTES
// ======================================================

router.get('/applications', async (req, res) => {
  res.json(
    await Application.find({ user: req.userId }).sort({ updatedAt: -1 })
  );
});

router.post('/applications', async (req, res) => {
  res.status(201).json(
    await Application.create({
      ...req.body,
      user: req.userId
    })
  );
});

router.patch('/applications/:id', async (req, res) => {
  const item = await owned(
    Application,
    req.params.id,
    req.userId
  );

  if (!item) {
    return res.status(404).json({
      message: 'Application not found'
    });
  }

  Object.assign(item, req.body);

  await item.save();

  res.json(item);
});

router.delete('/applications/:id', async (req, res) => {
  const item = await Application.findOneAndDelete({
    _id: req.params.id,
    user: req.userId
  });

  if (!item) {
    return res.status(404).json({
      message: 'Application not found'
    });
  }

  res.json({ success: true });
});

// ======================================================
// REUSABLE CRUD ROUTES
// ======================================================

const crud = (routePath, Model, fields) => {
  router.get(routePath, async (req, res) => {
    res.json(
      await Model.find({ user: req.userId }).sort({ createdAt: -1 })
    );
  });

  router.post(routePath, async (req, res) => {
    res.status(201).json(
      await Model.create({
        ...Object.fromEntries(
          fields
            .filter(field => req.body[field] !== undefined)
            .map(field => [field, req.body[field]])
        ),
        user: req.userId
      })
    );
  });

  router.patch(`${routePath}/:id`, async (req, res) => {
    const item = await Model.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!item) {
      return res.status(404).json({
        message: 'Item not found'
      });
    }

    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    });

    await item.save();

    res.json(item);
  });

  router.delete(`${routePath}/:id`, async (req, res) => {
    const item = await Model.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!item) {
      return res.status(404).json({
        message: 'Item not found'
      });
    }

    res.json({ success: true });
  });
};

crud('/skills', Skill, [
  'name',
  'level',
  'targetRole',
  'priority',
  'status'
]);

crud('/interviews', Interview, [
  'company',
  'role',
  'round',
  'scheduledAt',
  'questions',
  'experience',
  'feedback',
  'outcome'
]);

crud('/roadmap', Roadmap, [
  'title',
  'category',
  'dueDate',
  'status'
]);

// ======================================================
// DASHBOARD ROUTE
// ======================================================

router.get('/dashboard', async (req, res) => {
  try {
    const now = new Date();

    const [
      apps,
      skills,
      interviewRecords,
      applicationInterviews,
      roadmap
    ] = await Promise.all([
      Application.find({ user: req.userId }),

      Skill.countDocuments({ user: req.userId }),

      Interview.find({
        user: req.userId,
        scheduledAt: { $gte: now }
      }),

      Application.find({
        user: req.userId,
        interviewAt: { $gte: now }
      }).select('_id company jobTitle interviewAt'),

      Roadmap.find({ user: req.userId })
    ]);

    const prepInterviews = interviewRecords.map(item => ({
      _id: item._id,
      company: item.company,
      role: item.role,
      scheduledAt: item.scheduledAt,
      round: item.round,
      source: 'Interview Prep'
    }));

    const appInterviews = applicationInterviews.map(item => ({
      _id: `application-${item._id}`,
      company: item.company,
      role: item.jobTitle,
      scheduledAt: item.interviewAt,
      round: 'Interview',
      source: 'Application'
    }));

    const allInterviews = [
      ...prepInterviews,
      ...appInterviews
    ];

    const uniqueInterviews = [
      ...new Map(
        allInterviews.map(item => [
          `${item.company}-${item.role}-${new Date(item.scheduledAt).getTime()}`,
          item
        ])
      ).values()
    ];

    const upcoming = uniqueInterviews
      .filter(item => new Date(item.scheduledAt) >= now)
      .sort(
        (a, b) =>
          new Date(a.scheduledAt) - new Date(b.scheduledAt)
      )
      .slice(0, 4);

    const total = apps.length;

    const interviewed = apps.filter(app =>
      ['Interview', 'Selected'].includes(app.status)
    ).length;

    const rejected = apps.filter(
      app => app.status === 'Rejected'
    ).length;

    res.json({
      total,
      interviews: interviewed,
      rejected,

      conversion: total
        ? Math.round((interviewed / total) * 100)
        : 0,

      skills,
      upcoming,

      pipeline: [
        'Saved',
        'Applied',
        'Shortlisted',
        'Interview',
        'Rejected',
        'Selected'
      ].map(status => ({
        status,
        count: apps.filter(app => app.status === status).length
      })),

      roadmap: {
        total: roadmap.length,
        completed: roadmap.filter(
          item => item.status === 'Completed'
        ).length
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);

    res.status(500).json({
      message: 'Unable to load dashboard data'
    });
  }
});

// ======================================================
// RESUMEIQ: ROLE-BASED RESUME ANALYZER
// ======================================================

router.post('/resumes/analyze', upload.single('resume'), async (req, res) => {
  try {
    // 1. Validate resume file
    if (!req.file) {
      return res.status(400).json({
        message: 'Upload a PDF or DOCX resume.'
      });
    }

    // 2. Validate target role
    const targetRole = String(
      req.body.targetRole || ''
    ).trim();

    if (!targetRole) {
      return res.status(400).json({
        message: 'Please select a target job role.'
      });
    }

    const roleProfile = findResumeRole(targetRole);

    if (!roleProfile) {
      return res.status(422).json({
        message: 'This role is not currently supported.',
        supportedRoles: Object.keys(resumeRoleProfiles)
      });
    }

    // 3. Extract resume text
    let extractedText = '';

    if (req.file.mimetype === 'application/pdf') {
      const data = await pdf(req.file.buffer);
      extractedText = data.text || '';
    } else {
      const data = await mammoth.extractRawText({
        buffer: req.file.buffer
      });

      extractedText = data.value || '';
    }

    const text = extractedText.trim();

    if (!text) {
      return res.status(422).json({
        message: 'No readable text found. Please upload a text-based PDF or DOCX resume.'
      });
    }

    const wordCount = text.split(/\s+/).filter(Boolean).length;

    // 4. Section analysis
    const sectionResults = detectResumeSections(text);

    const sectionsFound = sectionResults
      .filter(section => section.found)
      .map(section => section.name);

    const missingSections = sectionResults
      .filter(section => !section.found)
      .map(section => section.name);

    // 5. Contact analysis
    const contact = analyzeContactDetails(text);

    const missingContactDetails = Object.entries(contact)
      .filter(([, found]) => !found)
      .map(([key]) => key);

    // 6. Skill analysis
    const skillsByCategory = detectResumeSkills(text);

    const detectedSkills = Object.values(skillsByCategory).flat();

    // 7. Role-specific analysis
    const roleAnalysis = analyzeRoleFit(text, roleProfile);

    // 8. Content analysis
    const lines = text
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);

    const bulletPoints = lines.filter(line =>
      /^[-•●▪◦*]\s+/.test(line)
    );

    const contentMetrics = {
      wordCount,
      lineCount: lines.length,
      bulletPointCount: bulletPoints.length,

      averageWordsPerLine: lines.length
        ? Math.round(wordCount / lines.length)
        : 0
    };

    // 9. Optional job description matching
    const jobDescription = String(
      req.body.jobDescription || ''
    ).trim();

    let jobMatch = null;

    if (jobDescription) {
      const jobSkills = detectResumeSkills(jobDescription);

      const requiredJobSkills = Object.values(jobSkills).flat();

      const matchedJobSkills = requiredJobSkills.filter(skill =>
        detectedSkills.some(item =>
          item.toLowerCase() === skill.toLowerCase()
        )
      );

      const missingJobSkills = requiredJobSkills.filter(skill =>
        !matchedJobSkills.some(item =>
          item.toLowerCase() === skill.toLowerCase()
        )
      );

      jobMatch = {
        matchedSkills: matchedJobSkills,
        missingSkills: missingJobSkills,

        totalRequiredSkills: requiredJobSkills.length,

        matchPercentage: requiredJobSkills.length
          ? Math.round(
              (matchedJobSkills.length / requiredJobSkills.length) * 100
            )
          : null,

        note: requiredJobSkills.length
          ? 'This is a keyword comparison against the supplied job description, not a prediction of hiring or ATS screening outcomes.'
          : 'No supported technical skills were detected in the supplied job description.'
      };
    }

    // 10. Generate recommendations
    const recommendations = generateResumeRecommendations({
      contact,
      sectionsFound,
      missingRequiredSkills: roleAnalysis.missingRequiredSkills,
      missingKeywords: roleAnalysis.missingKeywords,
      roleAnalysis,
      wordCount,
      bulletPoints
    });

    // 11. Transparent document completeness indicator
    const sectionScore = Math.round(
      (sectionsFound.length / sectionResults.length) * 60
    );

    const contactScore = Math.round(
      (Object.values(contact).filter(Boolean).length / 4) * 20
    );

    const contentScore = Math.min(
      20,
      (bulletPoints.length > 0 ? 10 : 0) +
      (wordCount >= 150 && wordCount <= 900 ? 10 : 5)
    );

    const completenessScore = Math.min(
      100,
      sectionScore + contactScore + contentScore
    );

    // 12. Return report
    res.json({
      fileName: req.file.originalname,

      targetRole: roleProfile.role,

      wordCount,

      sectionsFound,
      missingSections,
      sectionDetails: sectionResults,

      contact,
      missingContactDetails,

      detectedSkills,
      skillsByCategory,

      contentMetrics,

      completenessScore,

      roleAnalysis,

      jobMatch,

      recommendations,

      notes: {
        completeness: 'The completeness score measures document structure and basic content indicators. It is not a job-fit score or official ATS score.',

        roleFit: 'Role matching uses a curated rule-based skills and keyword library. It cannot verify actual proficiency or guarantee hiring outcomes.',

        evidence: 'A skill appearing in a project or experience section is treated as contextual evidence, not proof of proficiency.'
      }
    });

  } catch (error) {
    console.error('Resume analysis error:', error);

    res.status(500).json({
      message: 'Unable to analyze this resume. Please try another PDF or DOCX file.'
    });
  }
});


// ======================================================
// DEMO DATA MANAGEMENT
// ======================================================

const DEMO_PREFIX = 'growvia-demo-v1';

const DEMO_SECTIONS = [
  'jobs',
  'applications',
  'skills',
  'interviews',
  'roadmap'
];

const demoModels = {
  jobs: {
    Model: Job,
    ownerField: 'createdBy'
  },
  applications: {
    Model: Application,
    ownerField: 'user'
  },
  skills: {
    Model: Skill,
    ownerField: 'user'
  },
  interviews: {
    Model: Interview,
    ownerField: 'user'
  },
  roadmap: {
    Model: Roadmap,
    ownerField: 'user'
  }
};


// ------------------------------------------------------
// VALIDATE SELECTED SECTIONS
// ------------------------------------------------------

function validateDemoSections(sections) {
  if (!Array.isArray(sections) || sections.length === 0) {
    return {
      valid: false,
      message: 'Select at least one demo section.'
    };
  }

  const invalid = sections.filter(
    section => !DEMO_SECTIONS.includes(section)
  );

  if (invalid.length) {
    return {
      valid: false,
      message: `Invalid demo sections: ${invalid.join(', ')}`
    };
  }

  return {
    valid: true,
    sections: [...new Set(sections)]
  };
}


// ------------------------------------------------------
// GENERATE DEMO RECORDS
// ------------------------------------------------------

function getDemoRecords(section, userId) {
  const now = Date.now();

  const records = {

    jobs: [
      {
        key: 'junior-react-developer',
        data: {
          title: 'Junior React Developer',
          company: 'Northstar Digital',
          location: 'Coimbatore, Tamil Nadu',
          employmentType: 'Full-time',
          experience: 'Fresher',
          salary: '₹2.5–4 LPA',
          description: 'Build responsive interfaces and integrate REST APIs.',
          requirements: [
            'JavaScript',
            'React',
            'REST API',
            'Git'
          ],
          createdBy: userId
        }
      },

      {
        key: 'python-developer-intern',
        data: {
          title: 'Python Developer Intern',
          company: 'DataSpring Labs',
          location: 'Remote',
          employmentType: 'Internship',
          experience: 'Fresher',
          salary: '₹10,000/month',
          description: 'Work on Python services and data processing.',
          requirements: [
            'Python',
            'SQL',
            'Git'
          ],
          createdBy: userId
        }
      },

      {
        key: 'frontend-developer',
        data: {
          title: 'Frontend Developer',
          company: 'PixelCraft',
          location: 'Chennai, Tamil Nadu',
          employmentType: 'Full-time',
          experience: '0–1 years',
          salary: '₹3–5 LPA',
          description: 'Develop accessible frontend experiences.',
          requirements: [
            'JavaScript',
            'React',
            'CSS',
            'REST API'
          ],
          createdBy: userId
        }
      },

      {
        key: 'software-testing-trainee',
        data: {
          title: 'Software Testing Trainee',
          company: 'QualityWorks',
          location: 'Coimbatore, Tamil Nadu',
          employmentType: 'Full-time',
          experience: 'Fresher',
          salary: '₹2–3 LPA',
          description: 'Write test cases and report defects.',
          requirements: [
            'SQL',
            'Testing',
            'Communication'
          ],
          createdBy: userId
        }
      }
    ],


    applications: [
      {
        key: 'northstar-react-application',
        data: {
          jobTitle: 'Junior React Developer',
          company: 'Northstar Digital',
          location: 'Coimbatore, Tamil Nadu',
          employmentType: 'Full-time',
          status: 'Applied',
          appliedAt: new Date(now - 2 * 86400000),
          notes: 'Demo application for testing the application tracker.',
          resumeVersion: 'Demo Resume v1',
          user: userId
        }
      },

      {
        key: 'dataspring-python-application',
        data: {
          jobTitle: 'Python Developer Intern',
          company: 'DataSpring Labs',
          location: 'Remote',
          employmentType: 'Internship',
          status: 'Shortlisted',
          appliedAt: new Date(now - 5 * 86400000),
          notes: 'Demo application showing a shortlisted status.',
          resumeVersion: 'Demo Resume v1',
          user: userId
        }
      },

      {
        key: 'pixelcraft-frontend-application',
        data: {
          jobTitle: 'Frontend Developer',
          company: 'PixelCraft',
          location: 'Chennai, Tamil Nadu',
          employmentType: 'Full-time',
          status: 'Interview',
          appliedAt: new Date(now - 8 * 86400000),
          interviewAt: new Date(now + 3 * 86400000),
          notes: 'Demo application with a scheduled interview.',
          resumeVersion: 'Demo Resume v2',
          user: userId
        }
      }
    ],


    skills: [
      {
        key: 'javascript-skill',
        data: {
          name: 'JavaScript',
          level: 'Intermediate',
          targetRole: 'Frontend Developer',
          priority: 'High',
          status: 'Learning',
          user: userId
        }
      },

      {
        key: 'react-skill',
        data: {
          name: 'React',
          level: 'Beginner',
          targetRole: 'Frontend Developer',
          priority: 'High',
          status: 'Learning',
          user: userId
        }
      },

      {
        key: 'python-skill',
        data: {
          name: 'Python',
          level: 'Intermediate',
          targetRole: 'Python Developer',
          priority: 'Medium',
          status: 'Learning',
          user: userId
        }
      },

      {
        key: 'sql-skill',
        data: {
          name: 'SQL',
          level: 'Beginner',
          targetRole: 'Software Developer',
          priority: 'High',
          status: 'Learning',
          user: userId
        }
      },

      {
        key: 'manual-testing-skill',
        data: {
          name: 'Manual Testing',
          level: 'Beginner',
          targetRole: 'Software Tester',
          priority: 'Medium',
          status: 'Not started',
          user: userId
        }
      }
    ],


    interviews: [
      {
        key: 'northstar-technical-interview',
        data: {
          company: 'Northstar Digital',
          role: 'Junior React Developer',
          round: 'Technical',
          scheduledAt: new Date(now + 3 * 86400000),
          questions: [
            'Explain React components.',
            'What is the difference between let and const?',
            'What are React hooks?',
            'Explain the useEffect hook.'
          ],
          experience: '',
          feedback: 'Demo interview record.',
          outcome: 'Pending',
          user: userId
        }
      },

      {
        key: 'dataspring-hr-interview',
        data: {
          company: 'DataSpring Labs',
          role: 'Python Developer Intern',
          round: 'HR',
          scheduledAt: new Date(now + 6 * 86400000),
          questions: [
            'Tell me about yourself.',
            'Why do you want to work with Python?',
            'What are your career goals?'
          ],
          experience: '',
          feedback: 'Demo interview record.',
          outcome: 'Pending',
          user: userId
        }
      }
    ],


    roadmap: [
      {
        key: 'javascript-revision',
        data: {
          title: 'Revise JavaScript fundamentals',
          category: 'Frontend Development',
          dueDate: new Date(now + 2 * 86400000),
          status: 'In progress',
          user: userId
        }
      },

      {
        key: 'react-practice',
        data: {
          title: 'Build a React project',
          category: 'Frontend Development',
          dueDate: new Date(now + 5 * 86400000),
          status: 'Not started',
          user: userId
        }
      },

      {
        key: 'sql-practice',
        data: {
          title: 'Practice SQL queries',
          category: 'Database',
          dueDate: new Date(now + 7 * 86400000),
          status: 'Not started',
          user: userId
        }
      },

      {
        key: 'mock-interview',
        data: {
          title: 'Complete a technical mock interview',
          category: 'Interview Preparation',
          dueDate: new Date(now + 10 * 86400000),
          status: 'Not started',
          user: userId
        }
      }
    ]

  };

  return records[section] || [];
}


// ------------------------------------------------------
// LOAD DEMO RECORDS WITHOUT DUPLICATES
// ------------------------------------------------------

async function loadDemoSection(section, userId) {
  const config = demoModels[section];

  if (!config) {
    throw new Error(`Unsupported demo section: ${section}`);
  }

  const { Model, ownerField } = config;

  const records = getDemoRecords(section, userId);

  const operations = records.map(record => ({
    updateOne: {
      filter: {
        [ownerField]: userId,
        demoKey: `${DEMO_PREFIX}:${section}:${record.key}`
      },

      update: {
        $setOnInsert: {
          ...record.data,
          demoKey: `${DEMO_PREFIX}:${section}:${record.key}`
        }
      },

      upsert: true
    }
  }));

  if (!operations.length) {
    return {
      added: 0,
      skipped: 0
    };
  }

  const result = await Model.bulkWrite(operations, {
    ordered: true
  });

  return {
    added: result.upsertedCount || 0,
    skipped: result.matchedCount || 0
  };
}


// ------------------------------------------------------
// PREVIEW DEMO DATA AND LOADING STATUS
// ------------------------------------------------------

router.get('/demo-data/preview', async (req, res) => {
  try {
    const userId = req.userId;

    const preview = {};

    await Promise.all(
      DEMO_SECTIONS.map(async section => {
        const { Model, ownerField } = demoModels[section];

        const prefix = `${DEMO_PREFIX}:${section}:`;

        const count = await Model.countDocuments({
          [ownerField]: userId,
          demoKey: {
            $regex: `^${prefix}`
          }
        });

        const total = getDemoRecords(section, userId).length;

        preview[section] = {
          loaded: count > 0,
          count,
          total,
          remaining: Math.max(total - count, 0),
          complete: count >= total
        };
      })
    );

    const loadedSections = DEMO_SECTIONS.filter(
      section => preview[section].loaded
    );

    res.json({
      success: true,
      sections: preview,
      loadedSections,
      availableSections: DEMO_SECTIONS,
      allLoaded: DEMO_SECTIONS.every(
        section => preview[section].complete
      )
    });

  } catch (error) {
    console.error('Demo preview error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to preview demo data.'
    });
  }
});


// ------------------------------------------------------
// LOAD SELECTED DEMO SECTIONS
// ------------------------------------------------------

router.post('/demo-data', async (req, res) => {
  try {
    const validation = validateDemoSections(req.body?.sections);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }

    const sections = validation.sections;

    const results = {};

    let totalAdded = 0;
    let totalSkipped = 0;

    for (const section of sections) {
      const result = await loadDemoSection(
        section,
        req.userId
      );

      results[section] = result;

      totalAdded += result.added;
      totalSkipped += result.skipped;
    }

    res.status(totalAdded > 0 ? 201 : 200).json({
      success: true,
      message: totalAdded > 0
        ? 'Demo data loaded successfully.'
        : 'Selected demo data was already loaded.',
      sections: results,
      added: totalAdded,
      skipped: totalSkipped
    });

  } catch (error) {
    console.error('Demo loading error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to load demo data.',
      error: error.message
    });
  }
});


// ------------------------------------------------------
// REMOVE SELECTED DEMO SECTIONS
// ------------------------------------------------------

router.delete('/demo-data', async (req, res) => {
  try {
    const validation = validateDemoSections(req.body?.sections);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }

    const sections = validation.sections;

    const results = {};

    let totalRemoved = 0;

    for (const section of sections) {
      const { Model, ownerField } = demoModels[section];

      const prefix = `${DEMO_PREFIX}:${section}:`;

      const result = await Model.deleteMany({
        [ownerField]: req.userId,
        demoKey: {
          $regex: `^${prefix}`
        }
      });

      const removed = result.deletedCount || 0;

      results[section] = {
        removed
      };

      totalRemoved += removed;
    }

    res.json({
      success: true,
      message: totalRemoved > 0
        ? 'Selected demo data removed successfully.'
        : 'No demo records were found in the selected sections.',
      sections: results,
      removed: totalRemoved
    });

  } catch (error) {
    console.error('Demo removal error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to remove demo data.',
      error: error.message
    });
  }
});


// ======================================================
// EXPORT ROUTER
// ======================================================

export default router;
