import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Spinner from '../components/ui/Spinner';

const Optimizer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await axios.get(`/api/jobs/${id}`);
        setJob(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch job details');
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleOptimize = async () => {
    try {
      setOptimizing(true);
      setError(null);
      setSuccess(false);
      const response = await axios.post(`/api/jobs/${id}/optimize`);
      
      // Check if there was a warning about PDF compilation
      if (response.data.warning) {
        setError(`⚠️ ${response.data.warning}`);
      } else {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 5000);
      }
      
      setJob(response.data);
      setOptimizing(false);
    } catch (err) {
      setError('❌ Failed to optimize resume. Please check your API key and try again.');
      setOptimizing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="flex flex-col items-center space-y-4">
          <Spinner size="large" className="text-primary" />
          <p className="text-foreground">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex flex-col gap-6 items-center py-12">
        <span className="material-symbols-outlined text-6xl text-destructive">error</span>
        <h2 className="font-display text-2xl font-black tracking-tight text-foreground">Job Not Found</h2>
        <p className="text-muted-foreground">The job you're looking for doesn't exist or has been deleted.</p>
        <Button onClick={() => navigate('/')} className="bg-primary text-white hover:bg-primary/90">
          <span className="material-symbols-outlined mr-2">arrow_back</span>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto p-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <button onClick={() => navigate('/')} className="flex items-center gap-1 hover:text-primary transition-colors">
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Dashboard
          </button>
          <span>/</span>
          <span>Resume Optimizer</span>
        </div>
        
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-black tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              AI Resume Optimizer
            </h1>
            <p className="text-muted-foreground mt-2">
              Optimize your resume with AI to perfectly match the job requirements
            </p>
          </div>
          
          {/* Job Status Badge */}
          <div className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 ring-inset ${
            job.status === 'Optimized' 
              ? 'bg-green-500/10 text-green-500 ring-green-500/20'
              : 'bg-blue-500/10 text-blue-500 ring-blue-500/20'
          }`}>
            <div className={`h-2 w-2 rounded-full ${
              job.status === 'Optimized' ? 'bg-green-500' : 'bg-blue-500'
            }`}></div>
            {job.status === 'Optimized' ? 'Previously Optimized' : 'Ready to Optimize'}
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-4 text-green-600">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined">check_circle</span>
            <span className="font-medium">Resume optimized successfully!</span>
          </div>
          <p className="text-sm mt-1 text-green-600/80">Your resume has been enhanced with AI-powered improvements.</p>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-red-600">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined">error</span>
            <span className="font-medium">{error}</span>
          </div>
          {error.includes('API key') && (
            <p className="text-sm mt-1 text-red-600/80">
              Please check your Gemini API key in <button onClick={() => navigate('/settings')} className="underline hover:no-underline">Settings</button>.
            </p>
          )}
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Job Information Card */}
        <Card className="lg:col-span-1 border border-border bg-card shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-primary">work</span>
              Job Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Client</p>
              <p className="text-sm font-medium text-foreground">{job.clientName}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Company</p>
              <p className="text-sm font-medium text-foreground">{job.companyName}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Position</p>
              <p className="text-sm font-medium text-foreground">{job.position}</p>
            </div>
            {job.jobLink && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Job Link</p>
                <a href={job.jobLink} target="_blank" rel="noopener noreferrer" 
                   className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  View Job Posting
                  <span className="material-symbols-outlined text-xs">open_in_new</span>
                </a>
              </div>
            )}
            {job.optimizedOn && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Last Optimized</p>
                <p className="text-sm text-foreground">{new Date(job.optimizedOn).toLocaleDateString()}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resume Preview and Actions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Resume Preview */}
          <Card className="border border-border bg-card shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="material-symbols-outlined text-primary">description</span>
                Current Resume
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-[400px] overflow-y-auto rounded-lg border border-border bg-muted/30 p-4">
                {job.baseLatexHtml ? (
                  <div dangerouslySetInnerHTML={{ __html: job.baseLatexHtml }} />
                ) : (
                  <p className="text-muted-foreground flex items-center gap-2">
                    <span className="material-symbols-outlined">description</span>
                    Resume will be processed when optimization starts
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Job Description */}
          <Card className="border border-border bg-card shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="material-symbols-outlined text-primary">assignment</span>
                Target Job Description
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-[300px] overflow-y-auto rounded-lg border border-border bg-muted/30 p-4">
                <pre className="whitespace-pre-wrap text-sm text-foreground">{job.jobDescription}</pre>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Card className="border border-border bg-card shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="material-symbols-outlined text-primary">auto_fix_high</span>
                AI Optimization
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Our AI will analyze your resume and the job description to create a perfectly tailored version.
                </p>
                
                <div className="flex flex-wrap gap-3">
                  <Button 
                    onClick={handleOptimize} 
                    disabled={optimizing}
                    className="bg-primary text-white hover:bg-primary/90 px-8 font-medium"
                    size="lg"
                  >
                    {optimizing ? (
                      <>
                        <Spinner size="small" className="mr-2" />
                        Optimizing...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined mr-2">auto_fix_high</span>
                        {job.status === 'Optimized' ? 'Re-Optimize Resume' : 'Optimize Resume'}
                      </>
                    )}
                  </Button>
                  
                  {job.optimizedLatex && (
                    <>
                      <Button 
                        onClick={() => navigate(`/view/${id}`)}
                        variant="outline"
                        size="lg"
                        className="px-6 border-primary text-primary hover:bg-primary hover:text-white"
                      >
                        <span className="material-symbols-outlined mr-2">compare</span>
                        View Changes
                      </Button>
                      
                      <Button 
                        onClick={() => window.open(`/api/jobs/${id}/download-latex`, '_blank')}
                        variant="secondary"
                        size="lg"
                        className="px-6 bg-secondary text-white hover:bg-secondary/90"
                      >
                        <span className="material-symbols-outlined mr-2">download</span>
                        Download LaTeX
                      </Button>
                    </>
                  )}

                  {job.optimizedResumePath && (
                    <Button 
                      onClick={() => window.open(`/uploads/${job.optimizedResumePath.split('/').pop()}`, '_blank')}
                      variant="secondary"
                      size="lg"
                      className="px-6 bg-secondary text-white hover:bg-secondary/90"
                    >
                      <span className="material-symbols-outlined mr-2">picture_as_pdf</span>
                      Download PDF
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Optimizer;