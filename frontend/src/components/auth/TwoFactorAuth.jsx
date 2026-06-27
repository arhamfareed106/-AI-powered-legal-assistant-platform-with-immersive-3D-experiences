import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { setup2FA, verify2FA, disable2FA } from '../../store/authSlice';

const TwoFactorAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isLoading, error, success } = useSelector(state => state.auth);
  const [step, setStep] = useState('setup'); // setup, verify, success
  const [formData, setFormData] = useState({
    code: '',
  });
  const [secret, setSecret] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);

  // Handle setup 2FA
  const handleSetup = async () => {
    try {
      const result = await dispatch(setup2FA()).unwrap();
      setSecret(result.secret);
      setQrCode(result.qr_code);
      setBackupCodes(result.backup_codes);
      setStep('verify');
    } catch (err) {
      // Error handled by slice
    }
  };

  // Handle verify 2FA
  const handleVerify = async () => {
    try {
      await dispatch(verify2FA(formData.code)).unwrap();
      setStep('success');
      // Redirect to dashboard after success
      setTimeout(() => {
        navigate(ROUTES.DASHBOARD);
      }, 1500);
    } catch (err) {
      // Error handled by slice
    }
  };

  // Handle disable 2FA
  const handleDisable = async () => {
    try {
      await dispatch(disable2FA()).unwrap();
      // After disabling, go back to login or profile
      navigate(ROUTES.LOGIN);
    } catch (err) {
      // Error handled by slice
    }
  };

  // If user already has 2FA enabled, show disable option
  if (user.two_factor_enabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="w-full max-w-md text-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-legal p-8">
            <div className="text-4xl mb-4">🔐</div>
            <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white mb-4">
              Two-Factor Authentication
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Your 2FA is currently enabled. You can disable it if needed.
            </p>
            <button
              onClick={handleDisable}
              className="w-full btn-outline"
            >
              Disable 2FA
            </button>
            <div className="mt-6">
              <Link to={ROUTES.DASHBOARD} className="text-sm text-primary-600 hover:text-primary-700">
                ← Back to dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="w-full max-w-md text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-legal p-8">
          {step === 'setup' && (
            <>
              <div className="text-4xl mb-4">🔐</div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white mb-4">
                Set up Two-Factor Authentication
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Scan the QR code with your authenticator app (Google Authenticator, Authy, etc.)
                then enter the 6-digit code to verify.
              </p>
              {!isLoading && secret && (
                <>
                  <div className="mb-6">
                    <img
                      src={`data:image/png;base64,${qrCode}`}
                      alt="QR Code"
                      className="w-48 h-48 mx-auto"
                    />
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Secret: {secret}
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded mb-6 text-left text-sm">
                    <p className="font-medium mb-2">Backup Codes (save these!):</p>
                    <p class="monospace word-break-break-all">
                      {backupCodes.map((code, index) => (
                        <span key={index} className="mr-2">
                          {code}{index < backupCodes.length - 1 && ' '}
                        </span>
                      ))}
                    </p>
                  </div>
                </>
              )}
              <input
                type="text"
                maxLength={6}
                value={formData.code}
                onChange={(e) => setFormData({ code: e.target.value })}
                className="input-field text-center text-2xl tracking-widest mb-4"
                placeholder="000000"
                disabled={isLoading}
              />
              {isLoading && (
                <div className="mb-4">Verifying...</div>
              )}
              <button
                onClick={handleVerify}
                disabled={isLoading || !formData.code}
                className="w-full btn-primary"
              >
                {isLoading ? 'Verifying...' : 'Verify and Enable'}
              </button>
              {error && (
                <p className="mt-2 text-red-500 dark:text-red-400">
                  {error}
                </p>
              )}
              <div className="mt-6">
                <Link to={ROUTES.LOGIN} className="text-sm text-primary-600 hover:text-primary-700">
                  ← Back to sign in
                </Link>
              </div>
            </>
          )}
          {step === 'verify' && (
            <>
              <div className="text-4xl mb-4">🔐</div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white mb-4">
                Verify Two-Factor Authentication
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Enter the 6-digit code from your authenticator app to verify and enable 2FA.
              </p>
              <input
                type="text"
                maxLength={6}
                value={formData.code}
                onChange={(e) => setFormData({ code: e.target.value })}
                className="input-field text-center text-2xl tracking-widest mb-4"
                placeholder="000000"
                disabled={isLoading}
              />
              {isLoading && (
                <div className="mb-4">Verifying...</div>
              )}
              <button
                onClick={handleVerify}
                disabled={isLoading || !formData.code}
                className="w-full btn-primary"
              >
                {isLoading ? 'Verifying...' : 'Verify and Enable'}
              </button>
              {error && (
                <p className="mt-2 text-red-500 dark:text-red-400">
                  {error}
                </p>
              )}
              <div className="mt-6">
                <Link to={ROUTES.LOGIN} className="text-sm text-primary-600 hover:text-primary-700">
                  ← Back to sign in
                </Link>
              </div>
            </>
          )}
          {step === 'success' && (
            <>
              <div className="text-4xl mb-4">✅</div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white mb-4">
                Two-Factor Authentication Enabled
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Your account is now secured with two-factor authentication.
              </p>
              <div className="mb-6">
                <button
                  onClick={() => navigate(ROUTES.DASHBOARD)}
                  className="w-full btn-primary"
                >
                  Go to Dashboard
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TwoFactorAuth;
