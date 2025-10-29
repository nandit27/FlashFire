import mongoose from 'mongoose';

const JobSchema = new mongoose.Schema({
  clientName: {
    type: String,
    required: true,
    trim: true
  },
  companyName: {
    type: String,
    required: true,
    trim: true
  },
  position: {
    type: String,
    required: true,
    trim: true
  },
  jobDescription: {
    type: String,
    required: true
  },
  jobLink: {
    type: String,
    trim: true
  },
  baseResumePath: {
    type: String,
    required: true
  },
  optimizedResumePath: {
    type: String
  },
  baseLatex: {
    type: String
  },
  optimizedLatex: {
    type: String
  },
  baseLatexHtml: {
    type: String
  },
  optimizedLatexHtml: {
    type: String
  },
  summary: {
    type: String
  },
  status: {
    type: String,
    enum: ['Pending', 'Optimized', 'Interviewing', 'Hired', 'Rejected'],
    default: 'Pending'
  },
  optimizedOn: {
    type: Date
  }
}, {
  timestamps: true
});

const Job = mongoose.model('Job', JobSchema);
export default Job;