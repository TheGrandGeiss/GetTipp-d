import React from 'react';
import { Sidebar } from '@/components/dashboard/sidebar'; // Ensure this path matches where you saved the Sidebar

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex min-h-screen bg-[#0a0a0a] text-white'>
      {/* 1. Sidebar (Hidden on mobile, Fixed on Desktop) */}
      <div className='hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col'>
        <Sidebar />
      </div>

      {/* 2. Main Content Area */}
      {/* md:pl-64 pushes the content over so it doesn't hide behind the sidebar */}
      <div className='flex flex-1 flex-col md:pl-64'>
        <main className='flex-1 p-6 md:p-8 overflow-y-auto'>{children}</main>
      </div>
    </div>
  );
}
