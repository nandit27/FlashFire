import React from 'react';
import JobForm from '@/components/JobForm';

const EditJob = () => {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-display text-4xl font-black tracking-tight text-text-primary-dark">Edit Application</h2>
      <JobForm isEditing={true} />
    </div>
  );
};

export default EditJob;