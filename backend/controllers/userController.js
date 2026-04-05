/**
 * controllers/userController.js
 * Profile read/update, resume upload + AI skill extraction
 */
const User    = require('../models/User');
const OpenAI  = require('openai');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const pdf     = require('pdf-parse');

// Multer config: store resumes in uploads/
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (_, file, cb) => cb(null, `resume_${Date.now()}${path.extname(file.originalname)}`),
});
exports.upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (_, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'));
  },
}).single('resume');

// GET /api/users/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const allowed = ['name','branch','year','skills','interests','cgpa','phone','linkedin','github'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// POST /api/users/resume
// Upload PDF → extract text → AI parse skills → return extracted skills
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const resumePath = req.file.path;
    const resumeUrl  = `/uploads/${req.file.filename}`;

    // Extract text from PDF
    const buffer  = fs.readFileSync(resumePath);
    const pdfData = await pdf(buffer);
    const text    = pdfData.text;

    let extractedSkills = [];

    // Use OpenAI if key available, else do basic keyword extraction
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-...') {
      try {
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{
            role: 'user',
            content: `Extract a list of technical and professional skills from this resume text. Return ONLY a JSON array of skill strings, no explanation.\n\nResume:\n${text.slice(0, 3000)}`
          }],
          temperature: 0,
        });
        const raw = response.choices[0].message.content.trim();
        extractedSkills = JSON.parse(raw.replace(/```json|```/g, '').trim());
      } catch (aiErr) {
        console.error('OpenAI extraction error:', aiErr.message);
        extractedSkills = basicSkillExtract(text);
      }
    } else {
      extractedSkills = basicSkillExtract(text);
    }

    // Save resumeUrl to user profile
    await User.findByIdAndUpdate(req.user._id, { resumeUrl });

    res.json({ success: true, resumeUrl, extractedSkills });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Basic skill extractor: keyword matching against a common skills list
 */
function basicSkillExtract(text) {
  const common = [
    'Python','JavaScript','TypeScript','Java','C++','C#','Go','Rust','Ruby','PHP','Swift','Kotlin',
    'React','Vue','Angular','Node.js','Express','Django','Flask','FastAPI','Spring','Laravel',
    'HTML','CSS','SQL','MongoDB','PostgreSQL','MySQL','Redis','GraphQL','REST','Docker','Kubernetes',
    'AWS','Azure','GCP','Git','Linux','Machine Learning','Deep Learning','NLP','Computer Vision',
    'TensorFlow','PyTorch','Scikit-learn','Pandas','NumPy','Tableau','Power BI',
    'Figma','Photoshop','UI/UX','Agile','Scrum','DevOps','CI/CD',
  ];
  const lower = text.toLowerCase();
  return common.filter(s => lower.includes(s.toLowerCase()));
}
