import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import DiffMatchPatch from 'diff-match-patch';

const ViewChanges = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('side-by-side'); // 'side-by-side' or 'unified'

  // Convert LaTeX to readable text for better comparison
  const latexToText = (latexContent) => {
    if (!latexContent) return '';
    
    return latexContent
      // Remove LaTeX commands and keep content
      .replace(/\\documentclass\{.*?\}/g, '')
      .replace(/\\usepackage\{.*?\}/g, '')
      .replace(/\\geometry\{.*?\}/g, '')
      .replace(/\\begin\{document\}/g, '')
      .replace(/\\end\{document\}/g, '')
      .replace(/\\begin\{center\}/g, '')
      .replace(/\\end\{center\}/g, '')
      .replace(/\\begin\{itemize\}/g, '')
      .replace(/\\end\{itemize\}/g, '')
      .replace(/\\item /g, '• ')
      .replace(/\\section\*?\{(.*?)\}/g, '\n\n$1\n' + '='.repeat(20))
      .replace(/\\textbf\{(.*?)\}/g, '$1')
      .replace(/\\Large/g, '')
      .replace(/\\hfill/g, '')
      .replace(/\\\\/g, '\n')
      .replace(/\n\s*\n\s*\n/g, '\n\n')
      .trim();
  };

  // Create word-level diff for better readability
  const createWordDiff = (original, optimized) => {
    const dmp = new DiffMatchPatch();
    
    // Convert to readable text first
    const originalText = latexToText(original);
    const optimizedText = latexToText(optimized);
    
    // Create diffs
    const diffs = dmp.diff_main(originalText, optimizedText);
    dmp.diff_cleanupSemantic(diffs);
    
    return { diffs, originalText, optimizedText };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch job details
        const jobResponse = await axios.get(`/api/jobs/${id}`);
        setJob(jobResponse.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch job data');
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return <div className="flex justify-center py-8">Loading...</div>;
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <h2 className="font-display text-4xl font-black tracking-tight text-text-primary-dark">Resume Comparison</h2>
        <div className="rounded-md bg-red-500/10 p-4 text-red-500">{error}</div>
        <Button onClick={() => navigate('/')} className="w-fit bg-primary text-background-dark hover:bg-primary/90">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  if (!job.optimizedLatex) {
    return (
      <div className="flex flex-col gap-6">
        <h2 className="font-display text-4xl font-black tracking-tight text-text-primary-dark">Resume Comparison</h2>
        <div className="rounded-md bg-yellow-500/10 p-4 text-yellow-500">
          This resume hasn't been optimized yet. Please optimize it first.
        </div>
        <Button 
          onClick={() => navigate(`/optimize/${id}`)} 
          className="w-fit bg-primary text-background-dark hover:bg-primary/90"
        >
          Go to Optimizer
        </Button>
      </div>
    );
  }

  if (!job || !job.baseLatex || !job.optimizedLatex) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-text-secondary-dark">No comparison data available</div>
      </div>
    );
  }

  const { diffs, originalText, optimizedText } = createWordDiff(job.baseLatex, job.optimizedLatex);

  // Render side-by-side comparison
  const renderSideBySide = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Original Version */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-border-dark">
            <h3 className="font-semibold text-text-primary-dark">Original Resume</h3>
          </div>
          <div className="max-h-[600px] overflow-y-auto rounded-lg bg-background-dark border border-border-dark p-6">
            <div className="whitespace-pre-wrap text-sm text-text-primary-dark leading-relaxed">
              {originalText}
            </div>
          </div>
        </div>

        {/* Optimized Version */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 pb-2 border-border-dark">
            <h3 className="font-semibold text-text-primary-dark">Optimized Resume</h3>
          </div>
          <div className="max-h-[600px] overflow-y-auto rounded-lg bg-background-dark border border-border-dark p-6">
            <div className="whitespace-pre-wrap text-sm text-text-primary-dark leading-relaxed">
              {optimizedText}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render unified diff with highlighting
  const renderUnifiedDiff = () => {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border-dark">
          <h3 className="font-semibold text-text-primary-dark">Changes Highlighted</h3>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500/30 border border-green-500 rounded-sm"></div>
              <span className="text-green-400">Added</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500/30 border border-red-500 rounded-sm"></div>
              <span className="text-red-400">Removed</span>
            </div>
          </div>
        </div>
        <div className="max-h-[600px] overflow-y-auto rounded-lg bg-background-dark border border-border-dark p-6">
          <div className="whitespace-pre-wrap text-sm leading-relaxed">
            {diffs.map((part, index) => {
              const [operation, text] = part;
              let className = 'text-text-primary-dark';
              let bgClassName = '';
              
              if (operation === 1) { // Addition
                className = 'text-green-300 font-medium';
                bgClassName = 'bg-green-500/20 border-l-2 border-green-500 pl-2';
              } else if (operation === -1) { // Deletion
                className = 'text-red-300 font-medium line-through';
                bgClassName = 'bg-red-500/20 border-l-2 border-red-500 pl-2';
              }

              return (
                <span 
                  key={index} 
                  className={`${className} ${bgClassName} ${bgClassName ? 'block py-1 my-1 rounded-r' : ''}`}
                >
                  {text}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-black tracking-tight text-text-primary-dark">
            Resume Comparison
          </h1>
          <p className="text-text-secondary-dark mt-2">
            Compare your original resume with the AI-optimized version
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 bg-surface-dark rounded-lg p-1 border border-border-dark">
          <button
            onClick={() => setViewMode('side-by-side')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              viewMode === 'side-by-side' 
                ? 'bg-primary text-background-dark shadow-sm' 
                : 'text-text-secondary-dark hover:text-text-primary-dark hover:bg-surface-dark/70'
            }`}
          >
            Side by Side
          </button>
          <button
            onClick={() => setViewMode('unified')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              viewMode === 'unified' 
                ? 'bg-primary text-background-dark shadow-sm' 
                : 'text-text-secondary-dark hover:text-text-primary-dark hover:bg-surface-dark/70'
            }`}
          >
            Unified Diff
          </button>
        </div>
      </div>

      {/* Main Comparison */}
      <Card className="border-border-dark bg-surface-dark/30 shadow-lg">
        <CardContent className="p-6">
          {viewMode === 'side-by-side' ? renderSideBySide() : renderUnifiedDiff()}
        </CardContent>
      </Card>

      {/* Summary */}
      {job.summary && (
        <Card className="border-border-dark bg-surface-dark/30 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">summarize</span>
              Optimization Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-background-dark/50 rounded-lg p-4 border border-border-dark">
              <p className="text-text-primary-dark leading-relaxed">{job.summary}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
        <Button 
          onClick={() => navigate(`/optimize/${id}`)} 
          className="bg-primary text-background-dark hover:bg-primary/90 font-medium"
        >
          <span className="material-symbols-outlined mr-2">auto_fix_high</span>
          Back to Optimizer
        </Button>
        
        {job.optimizedResumePath && (
          <Button 
            onClick={() => window.open(`/uploads/${job.optimizedResumePath.split('/').pop()}`, '_blank')}
            variant="outline"
            className="border-green-500 text-green-400 hover:bg-green-500/10"
          >
            <span className="material-symbols-outlined mr-2">download</span>
            Download PDF
          </Button>
        )}

        <Button 
          onClick={() => window.open(`/api/jobs/${id}/download-latex`, '_blank')}
          variant="outline"
          className="border-blue-500 text-blue-400 hover:bg-blue-500/10"
        >
          <span className="material-symbols-outlined mr-2">code</span>
          Download LaTeX
        </Button>
        
        <Button 
          onClick={() => navigate('/')} 
          variant="outline"
          className="border-border-dark text-text-secondary-dark hover:bg-surface-dark/70 hover:text-text-primary-dark"
        >
          <span className="material-symbols-outlined mr-2">home</span>
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default ViewChanges;