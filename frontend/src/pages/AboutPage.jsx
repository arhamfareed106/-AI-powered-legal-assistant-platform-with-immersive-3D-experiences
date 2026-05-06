import React from 'react';

const AboutPage = () => {
  return (
    <div className="container-custom py-16">
      <h1 className="heading-1 mb-6 text-center">About AI Lawyer</h1>
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-legal p-8">
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
          AI Lawyer Platform is revolutionizing legal services with artificial intelligence.
          Our mission is to make legal assistance accessible, affordable, and efficient for everyone.
        </p>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Founded in 2024, we combine cutting-edge AI technology with deep legal expertise
          to provide intelligent legal assistance 24/7.
        </p>
      </div>
    </div>
  );
};

export default AboutPage;
