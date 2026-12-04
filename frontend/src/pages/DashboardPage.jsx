import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import { 
  mockCases, 
  mockConsultations, 
  mockAnalytics, 
  mockNotifications,
  isDemoMode 
} from '../data/mockData';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const isDemo = isDemoMode();

  // Use mock data in demo mode
  const stats = [
    { 
      label: 'Total Cases', 
      value: isDemo ? mockAnalytics.totalCases : '12', 
      icon: '📁', 
      change: isDemo ? `${mockAnalytics.activeCases} active` : '+2 this month',
      link: ROUTES.CASES || '/cases'
    },
    { 
      label: 'Documents', 
      value: isDemo ? mockAnalytics.totalDocuments : '48', 
      icon: '📄', 
      change: isDemo ? `${mockAnalytics.documentsThisMonth} this month` : '+5 this week',
      link: ROUTES.DOCUMENTS || '/documents'
    },
    { 
      label: 'Consultations', 
      value: isDemo ? mockAnalytics.totalConsultations : '8', 
      icon: '💬', 
      change: isDemo ? `${mockAnalytics.upcomingConsultations} upcoming` : '3 upcoming',
      link: ROUTES.CONSULTATIONS || '/consultations'
    },
    { 
      label: 'AI Chats', 
      value: isDemo ? mockAnalytics.aiInteractions : '15', 
      icon: '🤖', 
      change: isDemo ? `${mockAnalytics.averageResponseTime}s avg response` : '5 today',
      link: ROUTES.CHAT
    },
  ];

  const recentCases = isDemo ? mockCases.slice(0, 3) : [
    { id: 1, title: 'Smith v. Johnson', status: 'Active', date: '2024-01-15', type: 'Civil Litigation' },
    { id: 2, title: 'ABC Corp Contract Review', status: 'Pending', date: '2024-01-14', type: 'Corporate Law' },
    { id: 3, title: 'Estate Planning - Doe Family', status: 'Completed', date: '2024-01-10', type: 'Estate Planning' },
  ];

  const upcomingConsultations = isDemo ? mockConsultations.filter(c => c.status === 'scheduled').slice(0, 3) : [];

  const recentNotifications = isDemo ? mockNotifications.slice(0, 5) : [];

  // Mock upcoming tasks
  const upcomingTasks = isDemo ? [
    { id: 1, title: 'Review employment contract analysis', due: 'Tomorrow', priority: 'High' },
    { id: 2, title: 'Follow up on trademark application', due: 'Mar 20', priority: 'Medium' },
    { id: 3, title: 'Prepare for business formation consultation', due: 'Mar 22', priority: 'Medium' },
    { id: 4, title: 'Sign NDA with Tech Corp', due: 'Mar 25', priority: 'Low' },
  ] : [
    { id: 1, title: 'File motion brief', due: 'Tomorrow', priority: 'High' },
    { id: 2, title: 'Client meeting - John Smith', due: 'Jan 20', priority: 'Medium' },
    { id: 3, title: 'Review contract amendments', due: 'Jan 22', priority: 'Medium' },
  ];

  return (
    <div className="container-custom py-8">
      {/* Welcome section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {user?.fullName?.split(' ')[0] || 'User'}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Here's what's happening with your cases today.
        </p>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-legal"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{stat.icon}</span>
              <span className="text-sm text-green-600 dark:text-green-400">
                {stat.change}
              </span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {stat.value}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {stat.label}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent cases */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-legal p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Recent Cases
          </h2>
          <div className="space-y-4">
            {recentCases.map((case_) => (
              <div
                key={case_.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <span className="text-lg">📁</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {case_.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {case_.type}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    case_.status === 'Active'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : case_.status === 'Pending'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                  }`}>
                    {case_.status}
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {case_.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming tasks */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-legal p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Upcoming Tasks
          </h2>
          <div className="space-y-4">
            {upcomingTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-600 mt-0.5"></div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                    {task.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Due: {task.due}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      task.priority === 'High'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
