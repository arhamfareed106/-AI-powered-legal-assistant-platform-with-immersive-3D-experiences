import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

const TwoFactorAuth = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="w-full max-w-md text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-legal p-8">
          <div className="text-4xl mb-4">🔐</div>
          <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white mb-4">
            Two-Factor Authentication
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Enter the 6-digit code from your authenticator app.
          </p>
          <input
            type="text"
            maxLength={6}
            className="input-field text-center text-2xl tracking-widest mb-4"
            placeholder="000000"
          />
          <button className="w-full btn-primary">Verify</button>
          <div className="mt-6">
            <Link to={ROUTES.LOGIN} className="text-sm text-primary-600 hover:text-primary-700">
              ← Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwoFactorAuth;
