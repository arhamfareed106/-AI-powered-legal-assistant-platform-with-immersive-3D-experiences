import React from 'react';
import { useSelector } from 'react-redux';

const ProfilePage = () => {
  const { user } = useSelector((state) => state.auth);
  
  return (
    <div className="container-custom py-16">
      <h1 className="heading-1 mb-6">Profile</h1>
      <div className="max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-legal p-8">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Full Name</label>
            <input type="text" className="input-field" defaultValue={user?.fullName} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input type="email" className="input-field" defaultValue={user?.email} />
          </div>
          <button className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
