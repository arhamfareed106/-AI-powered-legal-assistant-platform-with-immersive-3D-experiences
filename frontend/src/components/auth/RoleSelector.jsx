import React from 'react';
import { USER_ROLES } from '../../utils/constants';

const RoleSelector = ({ selectedRole, onSelectRole }) => {
  const roles = [
    {
      value: USER_ROLES.CLIENT,
      label: 'Client',
      icon: '👤',
      description: 'I need legal assistance',
    },
    {
      value: USER_ROLES.LAWYER,
      label: 'Lawyer',
      icon: '⚖️',
      description: 'I provide legal services',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {roles.map((role) => (
        <label
          key={role.value}
          className={`relative flex flex-col items-center p-6 border-2 rounded-xl cursor-pointer transition-all
            ${
              selectedRole === role.value
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary-300'
            }`}
        >
          <input
            type="radio"
            value={role.value}
            checked={selectedRole === role.value}
            onChange={(e) => onSelectRole(e.target.value)}
            className="sr-only"
          />
          <span className="text-4xl mb-3">{role.icon}</span>
          <span className="text-lg font-semibold text-gray-900 dark:text-white">
            {role.label}
          </span>
          <span className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {role.description}
          </span>
        </label>
      ))}
    </div>
  );
};

export default RoleSelector;
