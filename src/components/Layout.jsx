import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ToastContainer from './Toast';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="flex pt-14">
        <div className="hidden lg:block w-64 flex-shrink-0">
          <div className="fixed top-14 left-0 w-64 h-[calc(100vh-3.5rem)] overflow-y-auto">
            <Sidebar />
          </div>
        </div>
        <div className="lg:hidden">
          <Sidebar />
        </div>
        <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
