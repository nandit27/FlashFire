import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const JobForm = ({ isEditing = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    clientName: '',
    companyName: '',
    position: '',
    jobDescription: '',
    jobLink: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (isEditing && id) {
      const fetchJob = async () => {
        try {
          setLoading(true);
          const response = await axios.get(`/api/jobs/${id}`);
          const { clientName, companyName, position, jobDescription, jobLink } = response.data;
          setFormData({ clientName, companyName, position, jobDescription, jobLink });
          setLoading(false);
        } catch (err) {
          setError('Failed to fetch job details');
          setLoading(false);
        }
      };

      fetchJob();
    }
  }, [isEditing, id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      setFileError('Please upload a PDF or DOCX file');
      setResumeFile(null);
      return;
    }

    // Check file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setFileError('File size should be less than 10MB');
      setResumeFile(null);
      return;
    }

    setFileError('');
    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.clientName || !formData.companyName || !formData.position || !formData.jobDescription) {
      setError('Please fill in all required fields');
      return;
    }

    if (!isEditing && !resumeFile) {
      setFileError('Please upload a resume');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const formPayload = new FormData();
      Object.keys(formData).forEach(key => {
        formPayload.append(key, formData[key]);
      });

      if (resumeFile) {
        formPayload.append('resume', resumeFile);
      }

      if (isEditing) {
        await axios.put(`/api/jobs/${id}`, formPayload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await axios.post('/api/jobs', formPayload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      setLoading(false);
      navigate('/');
    } catch (err) {
      setError('Failed to save job. Please try again.');
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return <div className="flex justify-center py-8">Loading...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Card className="border-border-dark bg-surface-dark/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            {isEditing ? 'Edit Job Application' : 'Add New Job Application'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded-md bg-red-500/10 p-3 text-red-500">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="clientName" className="text-text-primary-dark">Client Name</Label>
                <Input
                  id="clientName"
                  name="clientName"
                  value={formData.clientName}
                  onChange={handleChange}
                  className="mt-1 border-border-dark bg-surface-dark text-text-primary-dark focus:border-primary focus:ring-primary"
                  placeholder="Enter client name"
                />
              </div>

              <div>
                <Label htmlFor="companyName" className="text-text-primary-dark">Company Name</Label>
                <Input
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  className="mt-1 border-border-dark bg-surface-dark text-text-primary-dark focus:border-primary focus:ring-primary"
                  placeholder="Enter company name"
                />
              </div>

              <div>
                <Label htmlFor="position" className="text-text-primary-dark">Position</Label>
                <Input
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  className="mt-1 border-border-dark bg-surface-dark text-text-primary-dark focus:border-primary focus:ring-primary"
                  placeholder="Enter position"
                />
              </div>

              <div>
                <Label htmlFor="jobDescription" className="text-text-primary-dark">Job Description</Label>
                <Textarea
                  id="jobDescription"
                  name="jobDescription"
                  value={formData.jobDescription}
                  onChange={handleChange}
                  className="mt-1 min-h-[150px] border-border-dark bg-surface-dark text-text-primary-dark focus:border-primary focus:ring-primary"
                  placeholder="Paste the job description here"
                />
              </div>

              <div>
                <Label htmlFor="jobLink" className="text-text-primary-dark">Job Application Link (Optional)</Label>
                <Input
                  id="jobLink"
                  name="jobLink"
                  value={formData.jobLink}
                  onChange={handleChange}
                  className="mt-1 border-border-dark bg-surface-dark text-text-primary-dark focus:border-primary focus:ring-primary"
                  placeholder="https://example.com/job"
                />
              </div>

              <div>
                <Label htmlFor="resume" className="text-text-primary-dark">
                  {isEditing ? 'Base Resume (Optional - Leave empty to keep current resume)' : 'Base Resume'}
                </Label>
                <div className="mt-1">
                  <Input
                    id="resume"
                    type="file"
                    accept=".pdf,.docx"
                    onChange={handleFileChange}
                    className="border-border-dark bg-surface-dark text-text-primary-dark focus:border-primary focus:ring-primary"
                  />
                  {fileError && <p className="mt-1 text-sm text-red-500">{fileError}</p>}
                  <p className="mt-1 text-sm text-text-secondary-dark">Accepted formats: PDF, DOCX (Max 10MB)</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/')}
                className="border-border-dark bg-surface-dark text-text-primary-dark hover:bg-surface-dark/70 hover:text-primary"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={loading}
                className="bg-primary text-background-dark hover:bg-primary/90"
              >
                {loading ? 'Saving...' : isEditing ? 'Update Job' : 'Add Job'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default JobForm;