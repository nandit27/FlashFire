import Job from '../models/Job.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { exec } from 'child_process';
import { GoogleGenerativeAI } from '@google/generative-ai';
import DiffMatchPatch from 'diff-match-patch';
import dotenv from 'dotenv';
import axios from 'axios';
import fetch from 'node-fetch';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize Gemini API
if (!process.env.GEMINI_API_KEY) {
  console.error('⚠️  GEMINI_API_KEY is not set in environment variables');
  throw new Error('GEMINI_API_KEY is required for resume optimization');
}

// Debug log (partially masked for security)
const maskedKey = process.env.GEMINI_API_KEY.substring(0, 8) + '...' + process.env.GEMINI_API_KEY.substring(process.env.GEMINI_API_KEY.length - 4);
console.log('🔑 Loading Gemini API key:', maskedKey);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Function to compile LaTeX using online service
// Function to compile LaTeX using online service
const compileLatexOnline = async (latexContent, outputFileName) => {
  // Clean LaTeX content of any markdown formatting
  const cleanedLatex = latexContent.replace(/^```latex\s*/i, '').replace(/```$/, '').trim();
  
  if (!cleanedLatex) {
    return { success: false, error: 'Empty LaTeX content after cleaning' };
  }
  
  try {
    console.log('🔄 Compiling LaTeX using LaTeX Online API...');
    
    // Use GET with URL-encoded text parameter (API requirement)
    const encodedLatex = encodeURIComponent(cleanedLatex);
    const url = `https://latexonline.cc/compile?text=${encodedLatex}&command=pdflatex`;
    
    const response = await fetch(url, {
      method: "GET",
      // No body or JSON needed
    });

    // Log full response details for debugging
    console.log('📡 Response status:', response.status);
    console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      // Get error log (service returns plain text with compilation errors)
      const errText = await response.text();
      console.error('❌ LaTeX compilation error log:', errText);
      throw new Error(`LaTeX compilation failed (status ${response.status}): ${errText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    
    // Basic check: PDFs start with %PDF-
    if (buffer.length < 1000 || !buffer.toString('utf8', 0, 5).startsWith('%PDF')) {
      throw new Error('Invalid PDF response (possible compilation warning or empty output)');
    }
    
    fs.writeFileSync(outputFileName, buffer);
    console.log('✅ PDF compiled successfully using LaTeX Online');
    return { success: true, pdfPath: outputFileName, service: 'LaTeX Online' };
    
  } catch (error) {
    console.error('❌ LaTeX Online compilation failed:', error.message);
    
    // No fallback for now—add one below if needed
    return { 
      success: false, 
      error: 'LaTeX Online compilation failed. Check logs for syntax errors. Full error: ' + error.message 
    };
  }
};

// Function to clean markdown formatting from LaTeX content + auto-fix common syntax issues
const cleanLatexContent = (latexContent) => {
  if (!latexContent) return '';
  
  // Remove markdown code block formatting
  let cleaned = latexContent
    .replace(/^```latex\s*\n/gi, '') // Remove opening ```latex
    .replace(/^```\s*\n/gi, '') // Remove opening ```
    .replace(/\n```\s*$/gi, '') // Remove closing ```
    .trim();
  
  // Auto-fix: Escape common special chars in text (LaTeX requires this outside math/tables)
  // Heuristic: Avoid escaping inside \begin{tabular}...\end{tabular} or math ($...$)
  let inTable = false;
  let inMath = false;
  cleaned = cleaned.split('\n').map(line => {
    // Detect table/math start/end (basic, not perfect)
    if (line.includes('\\begin{tabular')) inTable = true;
    if (line.includes('\\end{tabular')) inTable = false;
    if (line.includes('$') && !inMath) inMath = true; // Toggle on odd $ (simplified)
    if (line.includes('$') && inMath) inMath = false;
    
    if (!inTable && !inMath) {
      // Escape & -> \&, % -> \%, # -> \#, _ -> \_ (but not in commands like \section)
      line = line
        .replace(/&(?!\s*\\)/g, '\\&')  // & not followed by \\
        .replace(/%(?!\s*\\)/g, '\\%')  // % not followed by \\
        .replace(/#(?!\s*\\)/g, '\\#')  // # not followed by \\
        .replace(/_(?!\\)/g, '\\_');    // _ not followed by \\
    }
    return line;
  }).join('\n');
  
  console.log('🧹 Cleaned LaTeX content from markdown formatting + auto-fixed escapes');
  return cleaned;
};
// Function to convert LaTeX to readable HTML for preview
const latexToHtml = (latexContent) => {
  if (!latexContent) return '';
  
  let html = latexContent
    // Remove document structure
    .replace(/\\documentclass\{.*?\}/g, '')
    .replace(/\\usepackage\{.*?\}/g, '')
    .replace(/\\geometry\{.*?\}/g, '')
    .replace(/\\begin\{document\}/g, '')
    .replace(/\\end\{document\}/g, '')
    
    // Convert sections
    .replace(/\\section\*?\{(.*?)\}/g, '<h2 style="color: #00FFFF; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">$1</h2>')
    
    // Convert text formatting
    .replace(/\\textbf\{(.*?)\}/g, '<strong>$1</strong>')
    .replace(/\\Large\s+\\textbf\{(.*?)\}/g, '<h1 style="color: #E0E0E0; font-size: 24px; text-align: center; margin-bottom: 10px;">$1</h1>')
    
    // Convert center environment
    .replace(/\\begin\{center\}(.*?)\\end\{center\}/gs, '<div style="text-align: center; margin-bottom: 20px;">$1</div>')
    
    // Convert itemize
    .replace(/\\begin\{itemize\}(.*?)\\end\{itemize\}/gs, (match, content) => {
      const items = content.replace(/\\item\s+/g, '<li style="margin-bottom: 5px;">').replace(/\n\s*(?=<li)/g, '</li>\n');
      return `<ul style="margin: 10px 0; padding-left: 20px;">${items}</li></ul>`;
    })
    
    // Convert line breaks and spacing
    .replace(/\\\\/g, '<br>')
    .replace(/\\hfill/g, '<span style="float: right;">')
    .replace(/\n\s*\n/g, '<br><br>')
    .replace(/\n/g, ' ')
    
    // Clean up extra spaces
    .replace(/\s+/g, ' ')
    .trim();
  
  return `<div style="color: #E0E0E0; font-family: 'Inter', sans-serif; line-height: 1.6; max-width: 100%; padding: 20px;">${html}</div>`;
};

// Helper function to process the LaTeX file
const processTexFile = async (job, texFilePath, tempDir, res) => {
  try {
    // Read the LaTeX content
    const baseLatex = fs.readFileSync(texFilePath, 'utf8');
    job.baseLatex = baseLatex;
    
    // Get base file name for output files
    const baseFileName = path.basename(texFilePath, '.tex');
    
    // Optimize with Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    // In processTexFile, update the prompt:
    const prompt = `You are an expert LaTeX resume writer. Optimize the following LaTeX resume for the job description. Keep ALL original LaTeX formatting intact (e.g., sections, itemize, tabular). Make content more impactful: quantify achievements, use action verbs, tailor keywords.

      CRITICAL RULES FOR OUTPUT:
      - Return ONLY raw, compilable LaTeX code. NO markdown, code blocks, explanations, or wrappers like \`\`\`latex.
      - Ensure 100% valid LaTeX: 
        - Escape special chars in TEXT: & -> \\&, % -> \\%, # -> \\#, _ -> \\_, ^ -> \\^{}, ~ -> \\~{}.
        - Use & and \\\\ ONLY in tabular/array environments or line breaks—never in plain text.
        - Preserve \\documentclass, \\usepackage, \\begin{document}...\\end{document}.
        - No syntax errors—test mentally for pdflatex compatibility.
      - Structure: Keep concise (1-2 pages), professional.

      Job Description:
      ${job.jobDescription}

      Original LaTeX Resume (do not alter structure, just enhance text):
      ${baseLatex}`;
    
    const result = await model.generateContent(prompt);
    const rawOptimizedLatex = result.response.text();
    
    // Clean the LaTeX content to remove markdown formatting
    const optimizedLatex = cleanLatexContent(rawOptimizedLatex);
    
    // Generate HTML previews for both base and optimized LaTeX
    job.baseLatexHtml = latexToHtml(baseLatex);
    job.optimizedLatexHtml = latexToHtml(optimizedLatex);
    
    // Save cleaned optimized LaTeX
    job.optimizedLatex = optimizedLatex;
    
    // Write optimized LaTeX to file
    const optimizedTexPath = path.join(tempDir, `${baseFileName}_optimized.tex`);
    fs.writeFileSync(optimizedTexPath, optimizedLatex);
    
    // Compile to PDF using online service
    const optimizedPdfPath = path.join(tempDir, `${baseFileName}_optimized.pdf`);
    const compilationResult = await compileLatexOnline(optimizedLatex, optimizedPdfPath);
    
    if (compilationResult.success) {
      // PDF compilation successful
      job.optimizedResumePath = optimizedPdfPath;
      job.status = 'Optimized';
      job.optimizedOn = new Date();
      job.summary = 'Resume optimized and PDF generated successfully using online service';
      
      await job.save();
      res.status(200).json(job);
    } else {
      // PDF compilation failed, but LaTeX optimization was successful
      job.status = 'Optimized';
      job.optimizedOn = new Date();
      job.summary = 'Resume optimized successfully. PDF compilation failed - LaTeX file available for download.';
      
      await job.save();
      res.status(200).json({ 
        ...job.toObject(),
        warning: 'PDF compilation failed but LaTeX optimization was successful.',
        error: compilationResult.error,
        latexAvailable: true
      });
    }
  } catch (geminiError) {
    console.error('Gemini API Error:', geminiError);
    
    // Check if it's an API key issue
    if (geminiError.message && geminiError.message.includes('API key not valid')) {
      return res.status(401).json({ 
        message: 'Error optimizing resume with AI', 
        error: 'Invalid Gemini API key. Please check your GEMINI_API_KEY in the .env file.',
        details: 'Get a valid API key from https://makersuite.google.com/app/apikey'
      });
    }
    
    // Check if it's a quota/billing issue
    if (geminiError.message && (geminiError.message.includes('quota') || geminiError.message.includes('billing'))) {
      return res.status(429).json({ 
        message: 'Error optimizing resume with AI', 
        error: 'API quota exceeded or billing issue. Please check your Google Cloud billing settings.',
        details: geminiError.message
      });
    }
    
    // Generic error
    res.status(500).json({ 
      message: 'Error optimizing resume with AI', 
      error: geminiError.message,
      details: 'Please check your API key and try again.'
    });
  }
};

// Create a new job
export const createJob = async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a resume file' });
    }

    const { clientName, companyName, position, jobDescription, jobLink } = req.body;
    
    // Create new job
    const job = new Job({
      clientName,
      companyName,
      position,
      jobDescription,
      jobLink,
      baseResumePath: req.file.path
    });

    await job.save();
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all jobs
export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get a specific job
export const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a job
export const updateJob = async (req, res) => {
  try {
    // Get the existing job first
    const existingJob = await Job.findById(req.params.id);
    
    if (!existingJob) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Parse form data (multipart/form-data sends fields as strings)
    const clientName = req.body.clientName || existingJob.clientName;
    const companyName = req.body.companyName || existingJob.companyName;
    const position = req.body.position || existingJob.position;
    const jobDescription = req.body.jobDescription || existingJob.jobDescription;
    const jobLink = req.body.jobLink || existingJob.jobLink;
    
    // Update object
    const updateData = {
      clientName,
      companyName,
      position,
      jobDescription,
      jobLink
    };
    
    // If a new resume file was uploaded, update the path
    if (req.file) {
      updateData.baseResumePath = req.file.path;
      // Reset optimization data if resume changes
      updateData.baseLatex = null;
      updateData.optimizedLatex = null;
      updateData.optimizedResumePath = null;
      updateData.status = 'Pending';
      updateData.optimizedOn = null;
    }
    
    // Find job and update
    const job = await Job.findByIdAndUpdate(
      req.params.id, 
      updateData,
      { new: true }
    );
    
    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a job
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Delete associated files
    if (job.baseResumePath && fs.existsSync(job.baseResumePath)) {
      fs.unlinkSync(job.baseResumePath);
    }
    
    if (job.optimizedResumePath && fs.existsSync(job.optimizedResumePath)) {
      fs.unlinkSync(job.optimizedResumePath);
    }
    
    await Job.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Convert resume to LaTeX and optimize with Gemini
export const optimizeResume = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Create temp directory if it doesn't exist
    const tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    // Get file extension
    const fileExt = path.extname(job.baseResumePath).toLowerCase();
    const baseFileName = path.basename(job.baseResumePath, fileExt);
    const texFilePath = path.join(tempDir, `${baseFileName}.tex`);
    
    // Check if the file is already a .tex file
    if (fileExt === '.tex') {
      // If it's already a .tex file, just copy it
      fs.copyFileSync(job.baseResumePath, texFilePath);
      processTexFile(job, texFilePath, tempDir, res);
      return;
    }
    
    // Convert to LaTeX using pandoc
    const pandocCommand = `pandoc "${job.baseResumePath}" -o "${texFilePath}"`;
    
    exec(pandocCommand, (error, stdout, stderr) => {
      if (error) {
        // Check if the error is because pandoc is not installed
        if (stderr.includes('command not found')) {
          return res.status(500).json({ 
            message: 'Error converting resume to LaTeX', 
            error: 'Pandoc is not installed on the server. Please install pandoc or use a .tex file directly.',
            details: 'To install pandoc, run: brew install pandoc (macOS) or apt-get install pandoc (Linux)'
          });
        }
        return res.status(500).json({ message: 'Error converting resume to LaTeX', error: stderr });
      }
      
      processTexFile(job, texFilePath, tempDir, res);
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Compare base and optimized resumes
export const compareResumes = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    if (!job.baseLatex || !job.optimizedLatex) {
      return res.status(400).json({ message: 'Base or optimized resume not available' });
    }
    
    // Use diff-match-patch to generate diff
    const dmp = new DiffMatchPatch();
    const diffs = dmp.diff_main(job.baseLatex, job.optimizedLatex);
    dmp.diff_cleanupSemantic(diffs);
    
    res.status(200).json({ diffs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Download LaTeX file
export const downloadLatex = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    if (!job.optimizedLatex) {
      return res.status(400).json({ message: 'No optimized LaTeX content available' });
    }
    
    // Set headers for file download
    const filename = `${job.clientName}_${job.companyName}_optimized.tex`.replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Type', 'application/x-tex');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    // Send the LaTeX content
    res.send(job.optimizedLatex);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};