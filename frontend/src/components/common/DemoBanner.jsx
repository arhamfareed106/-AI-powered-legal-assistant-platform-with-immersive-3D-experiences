import React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { exitDemoMode } from '../../store/authSlice';
import { ROUTES } from '../../utils/constants';
import { isDemoMode } from '../../data/mockData';

const DemoBanner = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isDemo = isDemoMode();

  if (!isDemo) return null;

  const handleExitDemo = () => {
    dispatch(exitDemoMode());
    navigate(ROUTES.HOME);
  };

  const handleSignUp = () => {
    dispatch(exitDemoMode());
    navigate(ROUTES.REGISTER);
  };

  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg"
    >
      <div className="container-custom py-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎯</span>
            <div>
              <p className="font-semibold text-sm sm:text-base">
                Demo Mode Active - Exploring with Mock Data
              </p>
              <p className="text-xs text-white/80">
                Sign up to access real features, AI assistance, and legal consultations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSignUp}
              className="px-4 py-2 bg-white text-purple-600 rounded-lg font-medium hover:bg-purple-50 transition-colors text-sm"
            >
              Sign Up Free
            </button>
            <button
              onClick={handleExitDemo}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-medium transition-colors text-sm border border-white/30"
            >
              Exit Demo
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DemoBanner;
