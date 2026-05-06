import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Product: [
      { label: 'Features', path: '/#features' },
      { label: 'Pricing', path: ROUTES.PRICING },
      { label: 'Legal Library', path: ROUTES.LEGAL_LIBRARY },
      { label: 'API', path: '/api' },
    ],
    Company: [
      { label: 'About', path: ROUTES.ABOUT },
      { label: 'Contact', path: ROUTES.CONTACT },
      { label: 'Careers', path: '/careers' },
      { label: 'Blog', path: '/blog' },
    ],
    Legal: [
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Cookie Policy', path: '/cookies' },
      { label: 'Disclaimer', path: '/disclaimer' },
    ],
    Support: [
      { label: 'Help Center', path: '/help' },
      { label: 'Documentation', path: '/docs' },
      { label: 'Status', path: '/status' },
      { label: 'Report Issue', path: '/report' },
    ],
  };

  const socialLinks = [
    { label: 'Twitter', icon: '🐦', url: 'https://twitter.com' },
    { label: 'LinkedIn', icon: '💼', url: 'https://linkedin.com' },
    { label: 'GitHub', icon: '🐙', url: 'https://github.com' },
    { label: 'Discord', icon: '💬', url: 'https://discord.com' },
  ];

  return (
    <footer className="bg-legal-gradient text-white">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand section */}
          <div className="lg:col-span-2">
            <Link to={ROUTES.HOME} className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                <span className="text-2xl">⚖️</span>
              </div>
              <div>
                <h3 className="text-xl font-serif font-bold">AI Lawyer</h3>
                <p className="text-xs text-white/70">Intelligent Legal Assistant</p>
              </div>
            </Link>
            <p className="text-sm text-white/70 mb-6 max-w-xs">
              Experience the future of legal assistance with AI-powered insights, 
              3D visualizations, and comprehensive document management.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  aria-label={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links sections */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-white/90">
                {category}
              </h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      className="text-sm text-white/70 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter section */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="max-w-md">
            <h4 className="text-lg font-semibold mb-2">Stay Updated</h4>
            <p className="text-sm text-white/70 mb-4">
              Subscribe to our newsletter for the latest updates and legal insights.
            </p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-legal-gold"
              />
              <button
                type="submit"
                className="px-6 py-2 bg-legal-gold text-white font-medium rounded-lg hover:bg-yellow-600 transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom section */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-white/70">
            © {currentYear} AI Lawyer Platform. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/70">
              Made with ❤️ for the legal community
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
