import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Job from './models/Job.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected for seeding'))
  .catch(err => console.error('MongoDB connection error:', err));

// Sample job descriptions
const jobDescriptions = [
  `We are looking for a Frontend Developer to join our team. The ideal candidate should have experience with React, JavaScript, HTML, and CSS. Responsibilities include implementing user interfaces, collaborating with designers, and ensuring cross-browser compatibility.`,
  
  `Backend Developer position available. Must have experience with Node.js, Express, and MongoDB. The role involves designing and implementing APIs, optimizing database queries, and ensuring application security.`,
  
  `Full Stack Developer needed for our growing startup. Experience with React, Node.js, and SQL databases required. You will be responsible for developing both client and server-side applications, implementing responsive designs, and optimizing application performance.`,
  
  `UX Designer position open. The ideal candidate should have a portfolio demonstrating user-centered design processes, experience with design tools like Figma or Sketch, and knowledge of usability testing methodologies.`
];

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Create a sample resume file
const createSampleResume = (index) => {
  const resumeContent = `
% Sample Resume ${index}
\\documentclass{article}
\\usepackage{geometry}
\\geometry{a4paper, margin=1in}
\\usepackage{hyperref}

\\begin{document}

\\begin{center}
    {\\Large \\textbf{John Doe}}\\\\
    123 Main Street, City, State 12345\\\\
    (123) 456-7890 | john.doe@email.com
\\end{center}

\\section*{Education}
\\textbf{University of Technology} \\hfill 2015 - 2019\\\\
Bachelor of Science in Computer Science

\\section*{Experience}
\\textbf{Software Developer} \\hfill 2019 - Present\\\\
Tech Company, City, State
\\begin{itemize}
    \\item Developed and maintained web applications using React and Node.js
    \\item Collaborated with cross-functional teams to implement new features
    \\item Improved application performance by 30\\%
\\end{itemize}

\\textbf{Web Developer Intern} \\hfill Summer 2018\\\\
Startup Inc., City, State
\\begin{itemize}
    \\item Assisted in developing responsive websites
    \\item Implemented UI components using HTML, CSS, and JavaScript
\\end{itemize}

\\section*{Skills}
JavaScript, React, Node.js, HTML, CSS, Git, MongoDB, SQL

\\end{document}
`;

  const resumePath = path.join(uploadsDir, `sample_resume_${index}.tex`);
  fs.writeFileSync(resumePath, resumeContent);
  return resumePath;
};

// Seed the database
const seedDatabase = async () => {
  try {
    // Clear existing data
    await Job.deleteMany({});
    
    // Create sample jobs
    const jobs = [];
    
    for (let i = 0; i < 4; i++) {
      const resumePath = createSampleResume(i + 1);
      
      jobs.push({
        clientName: `Client ${i + 1}`,
        companyName: `Company ${i + 1}`,
        position: ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'UX Designer'][i],
        jobDescription: jobDescriptions[i],
        jobLink: `https://example.com/job${i + 1}`,
        baseResumePath: resumePath,
        baseLatex: fs.readFileSync(resumePath, 'utf8'),
        status: ['Pending', 'Optimized', 'Interviewing', 'Hired'][i],
        optimizedOn: i > 0 ? new Date() : null
      });
      
      // Add optimized content for jobs with status other than 'Pending'
      if (i > 0) {
        const optimizedLatex = fs.readFileSync(resumePath, 'utf8')
          .replace('Software Developer', ['Frontend Developer', 'Backend Developer', 'Full Stack Developer'][i-1])
          .replace('Tech Company', `Company ${i}`)
          .replace('web applications', ['React applications', 'Node.js APIs', 'full-stack applications'][i-1])
          // Add some skills based on the position
          .replace('JavaScript, React, Node.js, HTML, CSS, Git, MongoDB, SQL', 
            i === 1 ? 'JavaScript, React, Redux, HTML5, CSS3, Tailwind, Material UI, Git' : 
            i === 2 ? 'Node.js, Express, MongoDB, PostgreSQL, REST APIs, GraphQL, Docker, AWS' : 
            'JavaScript, React, Node.js, Express, MongoDB, PostgreSQL, Docker, CI/CD');
        
        jobs[i].optimizedLatex = optimizedLatex;
        jobs[i].summary = `Resume optimized to highlight ${['frontend', 'backend', 'full-stack'][i-1]} skills`;
      }
    }
    
    await Job.insertMany(jobs);
    
    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();