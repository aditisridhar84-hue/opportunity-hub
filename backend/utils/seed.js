require('dotenv').config();
const mongoose    = require('mongoose');
const Opportunity = require('../models/Opportunity');
const User        = require('../models/User');

const OPPS = [
  {
    title:'PM Internship Scheme 2026 — Round 3',company:'Ministry of Corporate Affairs, Govt of India',
    type:'internship',description:'Round 3 LIVE with 21,700+ paid internship vacancies across India\'s top 500 companies. Sectors include IT, healthcare, retail, logistics, manufacturing, banking, and hospitality. Digital tamper-proof certificate on completion.',
    skillsRequired:[],eligibility:{branches:[],minYear:1,maxYear:4,minCgpa:0},
    stipend:'Rs 9,000/month + Rs 6,000 joining grant',location:'Pan India',
    deadline:new Date('2026-05-31'),applyLink:'https://pminternship.mca.gov.in/',
    logoEmoji:'🇮🇳',logoBg:'#166534',tags:['internship','govt'],source:'pminternship.mca.gov.in',
    eligText:'Age 18-25, any stream, non-IIT/IIM',isActive:true
  },
  {
    title:'DRDO INMAS Internship 2026',company:'DRDO — Institute of Nuclear Medicine (Delhi)',
    type:'research',description:'Final-year BTech and PG students for 6-month paid internship in Delhi. Work on defense technology research in radiation countermeasures and cognitive sciences.',
    skillsRequired:['C++','Python','Biotechnology','Electronics'],eligibility:{branches:['CSE','ECE','ME'],minYear:3,maxYear:4,minCgpa:7.5},
    stipend:'Rs 5,000/month + Govt Certificate',location:'Delhi',
    deadline:new Date('2026-04-30'),applyLink:'https://drdo.gov.in/',
    logoEmoji:'🔬',logoBg:'#1e3a8a',tags:['research','govt'],source:'drdo.gov.in',
    eligText:'Final year BE/BTech or MSc/MTech, minimum 75% marks',isActive:true
  },
  {
    title:'FSSAI Internship 2026 — April Cycle',company:'Food Safety and Standards Authority of India',
    type:'internship',description:'FSSAI April-June 2026 internship cycle. 2-6 months duration. Work across food safety regulation, IT systems, legal affairs, and public administration.',
    skillsRequired:['Law','Management','IT','Food Science'],eligibility:{branches:[],minYear:1,maxYear:4,minCgpa:0},
    stipend:'Rs 10,000 on completion',location:'New Delhi',
    deadline:new Date('2026-05-15'),applyLink:'https://fssai.gov.in/',
    logoEmoji:'🍱',logoBg:'#065f46',tags:['internship','govt'],source:'fssai.gov.in',
    eligText:'Full-time UG or PG students from recognized colleges',isActive:true
  },
  {
    title:'NHAI Summer Internship 2026',company:'National Highways Authority of India',
    type:'internship',description:'NHAI Summer Internship Programme 2026 — 500 interns. Duration May 5 to July 5. Work on National Highway projects, contract management, field execution.',
    skillsRequired:['Civil Engineering','Data Science','Management','Law'],eligibility:{branches:['CE','CSE','IT'],minYear:2,maxYear:4,minCgpa:0},
    stipend:'Rs 20,000/month',location:'Pan India',
    deadline:new Date('2026-04-30'),applyLink:'https://internshipsatnhai.digitalindiacorporation.in/',
    logoEmoji:'🛣️',logoBg:'#92400e',tags:['internship','govt'],source:'nhai.gov.in',
    eligText:'UG/PG students in Civil, CS, IT, Law, Management from reputed institutions',isActive:true
  },
  {
    title:'Mahindra Internship 2026',company:'Mahindra Group',
    type:'internship',description:'Hands-on experience across automotive, tech, and farm equipment divisions. Real industry exposure with one of India\'s largest conglomerates.',
    skillsRequired:['Mechanical Engineering','Management','Communication','CAD'],eligibility:{branches:['ME','CSE','IT'],minYear:2,maxYear:4,minCgpa:0},
    stipend:'Rs 8,000/month',location:'Mumbai / Pune',
    deadline:new Date('2026-04-25'),applyLink:'https://mahindra.com/careers',
    logoEmoji:'🚗',logoBg:'#c2410c',tags:['internship'],source:'mahindra.com',
    eligText:'2nd/3rd/Final year UG students, fresh graduates welcome',isActive:true
  },
  {
    title:'IBM Internship 2026 — AI and Cloud',company:'IBM India',
    type:'internship',description:'IBM 2026 internship programs in AI, Cloud Computing, Data Science, Cybersecurity, and Software Development. Interns work on live IBM projects with global teams.',
    skillsRequired:['Python','Machine Learning','Cloud','SQL','Docker'],eligibility:{branches:['CSE','IT','ECE'],minYear:2,maxYear:4,minCgpa:7.0},
    stipend:'Paid — Competitive',location:'Bengaluru / Hyderabad / Remote',
    deadline:new Date('2026-05-15'),applyLink:'https://ibm.com/careers',
    logoEmoji:'💙',logoBg:'#1e3a8a',tags:['internship','remote'],source:'ibm.com/careers',
    eligText:'UG or PG pursuing Bachelor or Master degree',isActive:true
  },
  {
    title:'TCS Research Internship 2026',company:'Tata Consultancy Services',
    type:'research',description:'Final-year BE/BTech, MTech, MS and PhD students for research internships. Work on industry-scale research problems with world-class TCS researchers.',
    skillsRequired:['Machine Learning','Python','Research','Statistics','Deep Learning'],eligibility:{branches:['CSE','IT','ECE'],minYear:3,maxYear:4,minCgpa:8.0},
    stipend:'Paid as per TCS norms',location:'Pune / Chennai / Bengaluru',
    deadline:new Date('2026-05-31'),applyLink:'https://tcs.com/careers',
    logoEmoji:'🧪',logoBg:'#0f766e',tags:['research','internship'],source:'tcs.com',
    eligText:'Final year BE/BTech, MTech, MS or PhD from premier institutes',isActive:true
  },
  {
    title:'GREAT Scholarship 2026 — Study in UK',company:'British Council and UK Government',
    type:'scholarship',description:'Covers full tuition for one-year postgraduate courses at 20 participating UK universities. One of the most accessible UK scholarships for Indian students.',
    skillsRequired:['IELTS','Leadership','Research'],eligibility:{branches:[],minYear:4,maxYear:4,minCgpa:7.0},
    stipend:'Full tuition — 1-year PG',location:'United Kingdom',
    deadline:new Date('2026-06-30'),applyLink:'https://study-uk.britishcouncil.org/',
    logoEmoji:'🇬🇧',logoBg:'#1e3a5f',tags:['scholarship'],source:'britishcouncil.org',
    eligText:'Indian students with UK university offer, IELTS required',isActive:true
  },
  {
    title:'IIT Bombay CodeBot Hackathon 2026',company:'IIT Bombay in collaboration with ARTPARK IISc',
    type:'hackathon',description:'CodeBot Hackathon — Rs 10+ lakh in prizes. National-level AI and robotics themes. Top performers get internship opportunities.',
    skillsRequired:['AI','Robotics','Python','Computer Vision','Innovation'],eligibility:{branches:[],minYear:1,maxYear:4,minCgpa:0},
    stipend:'Rs 10 Lakh+ prize pool',location:'Mumbai (hybrid)',
    deadline:new Date('2026-05-20'),applyLink:'https://iitb.ac.in/',
    logoEmoji:'🤖',logoBg:'#7c3aed',tags:['hackathon'],source:'iitb.ac.in',
    eligText:'UG/PG students from any Indian university',isActive:true
  },
  {
    title:'Google Cloud GenAI Academy APAC 2026',company:'Google Cloud',
    type:'hackathon',description:'Premier learning and hackathon programme across APAC. Three progressive cohorts plus Grand Hackathon finale. Learn to build GenAI solutions with enterprise-grade Google Cloud.',
    skillsRequired:['Python','Google Cloud','LLM','GenAI','API Development'],eligibility:{branches:['CSE','IT','ECE'],minYear:1,maxYear:4,minCgpa:0},
    stipend:'Up to USD 10,000 per cohort',location:'Remote / APAC',
    deadline:new Date('2026-05-31'),applyLink:'https://cloud.google.com/',
    logoEmoji:'🔵',logoBg:'#1565c0',tags:['hackathon','remote'],source:'cloud.google.com',
    eligText:'Developers and technical students across India and APAC',isActive:true
  },
  {
    title:'Chevening Scholarship 2026-27',company:'UK Government — Foreign Commonwealth Office',
    type:'scholarship',description:'Fully funded one-year Master\'s degree at any UK university. Connects scholars to a global alumni network of 50,000+. For future leaders.',
    skillsRequired:['Leadership','Communication','Research','IELTS'],eligibility:{branches:[],minYear:4,maxYear:4,minCgpa:6.5},
    stipend:'Fully funded — tuition + living + travel',location:'United Kingdom',
    deadline:new Date('2026-11-05'),applyLink:'https://www.chevening.org/',
    logoEmoji:'🎓',logoBg:'#7c3aed',tags:['scholarship'],source:'chevening.org',
    eligText:'Indian citizen, min 2 years work experience, IELTS 6.5+',isActive:true
  },
  {
    title:'IISc Summer Research Programme 2026',company:'Indian Institute of Science, Bengaluru',
    type:'research',description:'Work with IISc faculty on cutting-edge research. 2-month program June-July 2026. Accommodation on IISc campus provided.',
    skillsRequired:['Mathematics','Physics','Machine Learning','C++','Research'],eligibility:{branches:['CSE','ECE','ME','EE'],minYear:2,maxYear:3,minCgpa:8.0},
    stipend:'Rs 10,000/month + accommodation',location:'Bengaluru',
    deadline:new Date('2026-05-10'),applyLink:'https://iisc.ac.in/',
    logoEmoji:'🔭',logoBg:'#1e40af',tags:['research'],source:'iisc.ac.in',
    eligText:'Top-performing 2nd/3rd year UG students, CGPA above 8.0',isActive:true
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/opportunity_hub');
  console.log('Connected to MongoDB');

  await Opportunity.deleteMany({});
  await Opportunity.insertMany(OPPS);
  console.log(`Seeded ${OPPS.length} opportunities`);

  await User.deleteOne({ email: 'admin@hub.com' });
  await User.create({
    name: 'Admin User', email: 'admin@hub.com', password: 'admin123', role: 'admin',
    branch: 'CSE', year: 4, skills: ['Python','React','MongoDB','Node.js'],
  });
  console.log('Admin created: admin@hub.com / admin123');

  await User.deleteOne({ email: 'student@hub.com' });
  await User.create({
    name: 'Arjun Reddy', email: 'student@hub.com', password: 'student123', role: 'student',
    branch: 'CSE', year: 3, cgpa: 8.4,
    skills: ['Python','React','Machine Learning','SQL','Node.js'],
    interests: ['AI/ML','Web Dev','Open Source'],
  });
  console.log('Demo student: student@hub.com / student123');

  await mongoose.disconnect();
  console.log('Done!');
}

seed().catch(err => { console.error(err); process.exit(1); });