import React from 'react';
import { useParams } from 'react-router-dom';

const CaseStudyPage = () => {
  const { id } = useParams();
  
  return (
    <div className="container-custom py-16">
      <h1 className="heading-1 mb-6">Case Study #{id}</h1>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-legal p-8">
        <p className="text-gray-600 dark:text-gray-400">Case details coming soon...</p>
      </div>
    </div>
  );
};

export default CaseStudyPage;
