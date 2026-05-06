import React from 'react';

// Evidence Viewer - Placeholder
const EvidenceViewer = ({ evidence, onEvidenceClick }) => {
  return (
    <div className="w-full h-full evidence-viewer p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Evidence Items
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {evidence?.map((item, index) => (
          <div
            key={item.id || index}
            className="bg-white dark:bg-gray-800 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => onEvidenceClick?.(item)}
          >
            <div className="text-3xl mb-2">📎</div>
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {item.title}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {item.type}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EvidenceViewer;
