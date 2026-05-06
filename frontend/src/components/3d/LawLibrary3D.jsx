import React from 'react';

// Law Library 3D - Placeholder
const LawLibrary3D = ({ books, onBookClick }) => {
  return (
    <div className="w-full h-full law-library-3d p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Law Library
      </h3>
      <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
        {books?.map((book, index) => (
          <div
            key={book.id || index}
            className="book-spine bg-legal-gradient text-white rounded p-2 cursor-pointer hover:translate-z-2 transition-transform"
            onClick={() => onBookClick?.(book)}
            title={book.title}
          >
            <div className="text-xs truncate text-center">{book.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LawLibrary3D;
