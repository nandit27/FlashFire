import React from 'react';
import JobForm from '@/components/JobForm';

const AddJob = () => {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-display text-4xl font-black tracking-tight text-text-primary-dark">Add New Application</h2>
      <JobForm />
    </div>
  );
};

export default AddJob;