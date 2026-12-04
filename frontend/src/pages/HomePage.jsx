import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { ROUTES, PRACTICE_AREAS } from '../utils/constants';
import { enterDemoMode } from '../store/authSlice';

const HomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleTryDemo = () => {
    dispatch(enterDemoMode());
    navigate(ROUTES.DASHBOARD);
  };

  const features = [
    {
      icon: '🤖',
      title: 'AI-Powered Legal Assistant',
      description: 'Get instant legal insights and guidance powered by advanced AI models trained on millions of legal documents.',
    },
    {
      icon: '🏛️',
      title: '3D Courtroom Experience',
      description: 'Visualize your case in an immersive 3D courtroom environment with interactive elements and real-time updates.',
    },
    {
      icon: '📄',
      title: 'Smart Document Management',
      description: 'Upload, analyze, and generate legal documents with AI assistance. Electronic signing included.',
    },
    {
      icon: '💬',
      title: '24/7 Legal Consultation',
      description: 'Connect with AI lawyers anytime, anywhere. Get answers to your legal questions instantly.',
    },
    {
      icon: '📊',
      title: 'Case Analytics',
      description: 'Predict case outcomes with AI-powered analytics based on historical data and legal precedents.',
    },
    {
      icon: '🔒',
      title: 'Secure & Confidential',
      description: 'Bank-level encryption ensures your legal matters remain completely confidential and secure.',
    },
  ];

  const stats = [
    { value: '10M+', label: 'Legal Documents Analyzed' },
    { value: '500K+', label: 'Happy Clients' },
    { value: '99%', label: 'Accuracy Rate' },
    { value: '24/7', label: 'AI Support' },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Small Business Owner',
      content: 'AI Lawyer helped me draft contracts and understand my legal obligations. Saved me thousands in legal fees!',
      avatar: '👩‍💼',
    },
    {
      name: 'Michael Chen',
      role: 'Real Estate Investor',
      content: 'The document analysis feature is incredible. It caught issues my previous lawyer missed.',
      avatar: '👨‍💼',
    },
    {
      name: 'Emily Rodriguez',
      role: 'Startup Founder',
      content: 'Having 24/7 access to legal guidance has been a game-changer for my startup. Highly recommended!',
      avatar: '👩‍🔬',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-legal-gradient text-white overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-legal-gold rounded-full blur-3xl"></div>
        </div>

        <div className="container-custom relative z-10 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-block px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6">
                ✨ The Future of Legal Services is Here
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold mb-6 leading-tight">
                Your Intelligent{' '}
                <span className="text-legal-gold">Legal Assistant</span>{' '}
                Powered by AI
              </h1>
              <p className="text-lg text-white/80 mb-8 max-w-xl">
                Experience revolutionary legal assistance with immersive 3D experiences, 
                AI-powered insights, and comprehensive document management. Get expert 
                legal guidance anytime, anywhere.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to={ROUTES.REGISTER} className="btn-gold text-center">
                  Start Free Trial
                </Link>
                <button 
                  onClick={handleTryDemo}
                  className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white border-2 border-white/30 rounded-lg font-medium transition-all duration-300 backdrop-blur-sm hover:scale-105"
                >
                  🎯 Try Demo (No Sign-up)
                </button>
                <Link
                  to={ROUTES.CHAT}
                  className="px-8 py-4 bg-transparent border-2 border-white/30 text-white rounded-lg font-medium hover:bg-white/10 transition-all duration-300 text-center"
                >
                  Learn More
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-4 text-sm text-white/70">
                <span>✓ No credit card required</span>
                <span>✓ 14-day free trial</span>
                <span>✓ Cancel anytime</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <div className="text-[150px] leading-none text-center opacity-20">⚖️</div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                    <div className="text-6xl mb-4">🤖</div>
                    <p className="text-white/90 font-medium">AI Lawyer is ready to assist you</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 0L60 10C120 20 240 40 360 53.3C480 67 600 73 720 73.3C840 73 960 67 1080 53.3C1200 40 1320 20 1380 10L1440 0V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V0Z" fill="#F9FAFB"/>
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl sm:text-4xl font-bold text-legal-gold mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="section bg-white dark:bg-gray-800">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="heading-2 mb-4">
              Everything You Need for{' '}
              <span className="text-gradient-gold">Legal Success</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Comprehensive legal tools powered by cutting-edge AI technology
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card group hover:scale-105 transition-transform"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Practice Areas */}
      <section className="section bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="heading-2 mb-4">Practice Areas</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Expert assistance across multiple areas of law
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {PRACTICE_AREAS.slice(0, 8).map((area, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow text-center cursor-pointer"
              >
                <span className="text-lg font-medium text-gray-900 dark:text-white">
                  {area}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="section bg-white dark:bg-gray-800">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="heading-2 mb-4">
              Trusted by{' '}
              <span className="text-gradient-gold">Thousands</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              See what our clients have to say about their experience
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-700"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl">{testimonial.avatar}</div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 italic">
                  "{testimonial.content}"
                </p>
                <div className="mt-4 flex text-legal-gold">
                  {'⭐'.repeat(5)}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-legal-gradient text-white">
        <div className="container-custom text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="heading-2 mb-4">
              Ready to Transform Your Legal Experience?
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
              Join thousands of satisfied clients and lawyers who trust AI Lawyer for their legal needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={ROUTES.REGISTER} className="btn-gold">
                Start Your Free Trial
              </Link>
              <Link to={ROUTES.PRICING} className="px-6 py-3 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-white/20 transition-colors">
                View Pricing
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
