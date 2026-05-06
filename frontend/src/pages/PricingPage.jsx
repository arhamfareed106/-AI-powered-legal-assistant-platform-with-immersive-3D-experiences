import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

const PricingPage = () => {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Basic legal assistance',
      features: [
        '5 AI queries per month',
        'Basic document templates',
        'Email support',
        '1GB storage',
      ],
      cta: 'Get Started',
      popular: false,
    },
    {
      name: 'Basic',
      price: '$29',
      period: 'per month',
      description: 'For individuals',
      features: [
        '50 AI queries per month',
        'All document templates',
        'Priority email support',
        '10GB storage',
        'Basic document analysis',
      ],
      cta: 'Start Free Trial',
      popular: true,
    },
    {
      name: 'Premium',
      price: '$99',
      period: 'per month',
      description: 'For professionals',
      features: [
        'Unlimited AI queries',
        'Advanced document analysis',
        '24/7 priority support',
        '100GB storage',
        '3D courtroom visualization',
        'Case outcome prediction',
        'Video consultations',
      ],
      cta: 'Start Free Trial',
      popular: false,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: 'contact us',
      description: 'For law firms',
      features: [
        'Everything in Premium',
        'Unlimited storage',
        'Custom integrations',
        'Dedicated support',
        'Team management',
        'Advanced analytics',
        'SLA guarantee',
      ],
      cta: 'Contact Sales',
      popular: false,
    },
  ];

  return (
    <div className="container-custom py-16">
      <div className="text-center mb-16">
        <h1 className="heading-1 mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Choose the plan that best fits your legal needs
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
        {plans.map((plan, index) => (
          <div
            key={index}
            className={`relative bg-white dark:bg-gray-800 rounded-2xl p-8 ${
              plan.popular
                ? 'ring-2 ring-primary-500 shadow-legal-lg'
                : 'shadow-legal'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="bg-primary-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </span>
              </div>
            )}

            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {plan.name}
              </h3>
              <div className="flex items-baseline justify-center gap-1 mb-2">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">
                  {plan.price}
                </span>
                <span className="text-gray-500 dark:text-gray-400">
                  {plan.period}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {plan.description}
              </p>
            </div>

            <ul className="space-y-4 mb-8">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              to={ROUTES.REGISTER}
              className={`block w-full py-3 px-6 text-center rounded-lg font-medium transition-colors ${
                plan.popular
                  ? 'bg-primary-600 text-white hover:bg-primary-700'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PricingPage;
