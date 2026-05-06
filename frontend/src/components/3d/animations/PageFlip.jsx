import React, { useState } from 'react';
import { motion } from 'framer-motion';

// Page Flip Animation - For document viewing
const PageFlip = ({ pages, currentPage, onPageChange }) => {
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState('next');

  const handlePageChange = (direction) => {
    if (isFlipping) return;
    
    setIsFlipping(true);
    setFlipDirection(direction);
    
    setTimeout(() => {
      onPageChange(direction === 'next' ? currentPage + 1 : currentPage - 1);
      setIsFlipping(false);
    }, 600);
  };

  return (
    <div className="relative w-full h-full perspective-1000">
      {/* Previous page */}
      {currentPage > 0 && (
        <motion.div
          initial={{ rotateY: -180 }}
          animate={{ rotateY: 0 }}
          exit={{ rotateY: 180 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 bg-white dark:bg-gray-800 p-8 shadow-lg"
          style={{ transformOrigin: 'left center' }}
        >
          <div className="prose dark:prose-invert max-w-none">
            {pages[currentPage - 1]?.content}
          </div>
          <div className="absolute bottom-4 left-4 text-sm text-gray-500">
            Page {currentPage}
          </div>
        </motion.div>
      )}

      {/* Current page */}
      <motion.div
        initial={{ rotateY: 0 }}
        animate={{ rotateY: flipDirection === 'next' ? -180 : 180 }}
        transition={{ duration: 0.6 }}
        className="absolute inset-0 bg-white dark:bg-gray-800 p-8 shadow-lg"
        style={{ transformOrigin: 'left center', backfaceVisibility: 'hidden' }}
      >
        <div className="prose dark:prose-invert max-w-none">
          {pages[currentPage]?.content}
        </div>
        <div className="absolute bottom-4 left-4 text-sm text-gray-500">
          Page {currentPage + 1}
        </div>
      </motion.div>

      {/* Navigation buttons */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button
          onClick={() => handlePageChange('prev')}
          disabled={currentPage === 0 || isFlipping}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50"
        >
          Previous
        </button>
        <button
          onClick={() => handlePageChange('next')}
          disabled={currentPage === pages.length - 1 || isFlipping}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default PageFlip;
