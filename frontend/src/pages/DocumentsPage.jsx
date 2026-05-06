import React from 'react';

const DocumentsPage = () => {
  return (
    <div className="container-custom py-8">
      <h1 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-6">
        Documents
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-legal p-8 text-center">
        <div className="text-6xl mb-4">📄</div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Document Management
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Upload, organize, and manage your legal documents with AI-powered analysis.
        </p>
        <button className="btn-primary">
          Upload Document
        </button>
      </div>
    </div>
  );
};

export default DocumentsPage;
