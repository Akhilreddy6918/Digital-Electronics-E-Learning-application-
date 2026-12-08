import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearningProvider } from './contexts/LearningContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <LearningProvider>
        <App />
      </LearningProvider>
    </ErrorBoundary>
  </StrictMode>
);
