import React from 'react';

const ContactPage = () => {
  return (
    <div className="container-custom py-16">
      <h1 className="heading-1 mb-6 text-center">Contact Us</h1>
      <div className="max-w-xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-legal p-8">
        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Name</label>
            <input type="text" className="input-field" placeholder="Your name" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input type="email" className="input-field" placeholder="your@email.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Message</label>
            <textarea className="input-field" rows={5} placeholder="Your message"></textarea>
          </div>
          <button type="submit" className="w-full btn-primary">Send Message</button>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;
