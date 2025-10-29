import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const History = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get('/api/jobs');
        // Sort by optimizedOn date, most recent first
        const sortedJobs = response.data
          .filter(job => job.status === 'Optimized')
          .sort((a, b) => new Date(b.optimizedOn) - new Date(a.optimizedOn));
        setJobs(sortedJobs);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch job history');
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-8">Loading...</div>;
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <h2 className="font-display text-4xl font-black tracking-tight text-text-primary-dark">Optimization History</h2>
        <div className="rounded-md bg-red-500/10 p-4 text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-display text-4xl font-black tracking-tight text-text-primary-dark">Optimization History</h2>
      
      {jobs.length === 0 ? (
        <div className="rounded-md bg-surface-dark/50 p-8 text-center text-text-secondary-dark">
          <p className="mb-4 text-lg">No optimization history found</p>
          <p>Optimize a resume to see your history here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map(job => (
            <Card key={job._id} className="border-border-dark bg-surface-dark/50 shadow-lg transition-all duration-300 hover:shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold">{job.clientName}</CardTitle>
                <div className="text-sm text-text-secondary-dark">
                  {job.companyName} - {job.position}
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <div className="mb-2 text-sm font-medium text-text-secondary-dark">Optimized On</div>
                  <div className="text-text-primary-dark">
                    {new Date(job.optimizedOn).toLocaleString()}
                  </div>
                </div>
                
                {job.summary && (
                  <div className="mb-4">
                    <div className="mb-2 text-sm font-medium text-text-secondary-dark">Summary</div>
                    <div className="rounded-md bg-background-dark p-3 text-sm text-text-primary-dark">
                      {job.summary}
                    </div>
                  </div>
                )}
                
                <div className="flex flex-wrap gap-2">
                  <Link 
                    to={`/view/${job._id}`}
                    className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 py-2 text-xs font-medium text-background-dark transition-colors hover:bg-primary/90"
                  >
                    View Changes
                  </Link>
                  <Link 
                    to={`/optimize/${job._id}`}
                    className="inline-flex h-9 items-center justify-center rounded-md bg-surface-dark px-3 py-2 text-xs font-medium text-text-primary-dark ring-1 ring-inset ring-border-dark transition-colors hover:bg-surface-dark/70 hover:text-primary"
                  >
                    Re-Optimize
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;