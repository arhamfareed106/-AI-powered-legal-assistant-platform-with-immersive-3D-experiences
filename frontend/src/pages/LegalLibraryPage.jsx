import React from 'react';

const LegalLibraryPage = () => {
  return (
    <div className="container-custom py-16">
      <h1 className="heading-1 mb-6 text-center">Legal Library</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {['Contracts', 'Legal Precedents', 'Statutes', 'Case Law', 'Legal Forms', 'Guides'].map((category) => (
          <div key={category} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-legal cursor-pointer hover:shadow-legal-lg transition-shadow">
            <h3 className="text-lg font-semibold mb-2">{category}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Browse {category.toLowerCase()}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LegalLibraryPage;
