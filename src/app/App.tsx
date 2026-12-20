import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { router } from './router';

export const App: React.FC = () => {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <SmoothScrollProvider>
          <RouterProvider router={router} />
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3800,
              style: {
                background: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #E2E8F0',
                boxShadow:
                  '0 14px 32px -12px rgba(15, 23, 42, 0.14), 0 2px 8px -2px rgba(15, 23, 42, 0.06)',
                fontSize: '13px',
                borderRadius: '10px',
              },
              success: {
                iconTheme: {
                  primary: '#D4A13A',
                  secondary: '#FFFFFF',
                },
              },
              error: {
                iconTheme: {
                  primary: '#DC2626',
                  secondary: '#FFFFFF',
                },
              },
            }}
          />
        </SmoothScrollProvider>
      </MotionConfig>
    </HelmetProvider>
  );
};

export default App;
