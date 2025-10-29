import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import Spinner from '../components/ui/Spinner';

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/jobs');
        setJobs(response.data);
        setError('');
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch jobs');
        setJobs([]);
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await axios.delete(`/api/jobs/${id}`);
        setJobs(jobs.filter(job => job._id !== id));
      } catch (err) {
        setError('Failed to delete job');
      }
    }
  };

  const filteredJobs = jobs.filter(job => {
    if (!searchQuery) return true; // Return all jobs if search query is empty
    
    const searchTerm = searchQuery.toLowerCase();
    return (
      (job.clientName?.toLowerCase() || '').includes(searchTerm) ||
      (job.companyName?.toLowerCase() || '').includes(searchTerm) ||
      (job.position?.toLowerCase() || '').includes(searchTerm) ||
      (job.status?.toLowerCase() || '').includes(searchTerm)
    );
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-blue-500/10 text-blue-500 ring-blue-500/20';
      case 'Optimized':
        return 'bg-purple-500/10 text-purple-500 ring-purple-500/20';
      case 'Interviewing':
        return 'bg-yellow-500/10 text-yellow-500 ring-yellow-500/20';
      case 'Hired':
        return 'bg-green-500/10 text-green-500 ring-green-500/20';
      case 'Rejected':
        return 'bg-red-500/10 text-red-500 ring-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 ring-gray-500/20';
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="font-display text-4xl font-black tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">My Applications</h2>
        <Link to="/add-job">
          <Button className="flex h-12 min-w-[140px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-lg bg-primary px-5 text-sm font-bold text-background shadow-lg shadow-primary/20 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/30">
            <span className="material-symbols-outlined">add</span>
            <span className="truncate">New Application</span>
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="py-3 mb-4">
        <label className="flex h-12 w-full min-w-40 flex-col">
          <div className="flex h-full w-full flex-1 items-stretch rounded-lg shadow-md">
            <div className="flex items-center justify-center rounded-l-lg border border-border bg-muted pl-4 text-muted-foreground">
              <span className="material-symbols-outlined">search</span>
            </div>
            <input 
              className="form-input h-full flex-1 resize-none overflow-hidden rounded-r-lg border border-l-0 border-border bg-muted px-4 text-base font-normal leading-normal text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-1 focus:ring-primary" 
              placeholder="Filter by company, position, or status..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </label>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="flex items-center space-x-2">
            <Spinner size="large" className="text-primary" />
            <p className="text-foreground">Loading applications...</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex justify-center py-8">
          <div className="flex items-center space-x-2 rounded-lg bg-destructive/10 px-4 py-3 text-destructive">
            <span className="material-symbols-outlined">error</span>
            <p>{error}</p>
          </div>
        </div>
      ) : (
        <div className="py-3">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-lg">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted">
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Client Name</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Company & Position</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Optimized On</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredJobs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <span className="material-symbols-outlined text-4xl text-muted-foreground/50">work_off</span>
                        <p>No applications found</p>
                        <Link to="/add-job">
                          <Button variant="outline" size="sm" className="mt-2">
                            <span className="material-symbols-outlined mr-2 text-sm">add</span>
                            Add your first application
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredJobs.map((job) => (
                    <tr key={job._id} className="transition-colors hover:bg-muted/30">
                      <td className="h-[72px] px-6 py-4 text-sm font-medium text-foreground">{job.clientName}</td>
                      <td className="h-[72px] px-6 py-4">
                        <div className="text-sm font-medium text-foreground">{job.companyName}</div>
                        <div className="text-xs text-muted-foreground">{job.position}</div>
                      </td>
                      <td className="h-[72px] px-6 py-4">
                        <div className={`inline-flex items-center gap-2 rounded-full ${getStatusBadgeClass(job.status)} px-3 py-1 text-xs font-medium ring-1 ring-inset`}>
                          <div className={`h-1.5 w-1.5 rounded-full ${job.status === 'Pending' ? 'bg-blue-500' : 
                                          job.status === 'Optimized' ? 'bg-purple-500' : 
                                          job.status === 'Interviewing' ? 'bg-yellow-500' : 
                                          job.status === 'Hired' ? 'bg-green-500' : 
                                          job.status === 'Rejected' ? 'bg-red-500' : 'bg-gray-500'}`}></div>
                          {job.status}
                        </div>
                      </td>
                      <td className="h-[72px] px-6 py-4 text-sm text-muted-foreground">
                        {job.optimizedOn ? new Date(job.optimizedOn).toLocaleString() : 'Not optimized yet'}
                      </td>
                      <td className="h-[72px] px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link to={`/edit-job/${job._id}`} className="group relative rounded-full p-2 transition-colors hover:bg-primary/10 hover:text-primary">
                            <span className="material-symbols-outlined text-muted-foreground group-hover:text-primary">edit</span>
                          </Link>
                          <button 
                            onClick={() => handleDelete(job._id)} 
                            className="group relative rounded-full p-2 transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <span className="material-symbols-outlined text-muted-foreground group-hover:text-destructive">delete</span>
                          </button>
                          <Link to={`/optimize/${job._id}`} className="group relative rounded-full p-2 transition-colors hover:bg-secondary/10 hover:text-secondary">
                            <span className="material-symbols-outlined text-muted-foreground group-hover:text-secondary">auto_fix_high</span>
                          </Link>
                          {job.optimizedResumePath && (
                            <Link to={`/view/${job._id}`} className="group relative rounded-full p-2 transition-colors hover:bg-accent/10 hover:text-accent">
                              <span className="material-symbols-outlined text-muted-foreground group-hover:text-accent">visibility</span>
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;