'use client';

import ProtectedRoute from '../../src/components/ProtectedRoute';
import { useAuth } from '../../src/contexts/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/auth/login';
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-gray-700">
                  Welcome, {user?.firstName || user?.email}!
                </span>
                <div className="flex space-x-4">
                  <a
                    href="/profile"
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Profile
                  </a>
                  <a
                    href="/2fa"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    2FA Settings
                  </a>
                  {user?.role === 'ADMIN' && (
                    <a
                      href="/admin"
                      className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                      Admin Panel
                    </a>
                  )}
                  <button
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Welcome to your Dashboard
                </h2>
                <p className="text-gray-600 mb-6">
                  You have successfully logged in to your account.
                </p>
                
                <div className="bg-white shadow rounded-lg p-6 max-w-md mx-auto">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Account Information
                  </h3>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">Email:</dt>
                      <dd className="text-sm text-gray-900">{user?.email}</dd>
                    </div>
                    {user?.firstName && (
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">First Name:</dt>
                        <dd className="text-sm text-gray-900">{user.firstName}</dd>
                      </div>
                    )}
                    {user?.lastName && (
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Last Name:</dt>
                        <dd className="text-sm text-gray-900">{user.lastName}</dd>
                      </div>
                    )}
                    {user?.username && (
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">Username:</dt>
                        <dd className="text-sm text-gray-900">{user.username}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">Role:</dt>
                      <dd className="text-sm text-gray-900">{user?.role}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">Email Verified:</dt>
                      <dd className="text-sm text-gray-900">
                        {user?.emailVerified ? (
                          <span className="text-green-600">✓ Verified</span>
                        ) : (
                          <span className="text-red-600">✗ Not Verified</span>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}