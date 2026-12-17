import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearningProvider } from './contexts/LearningContext';
import { ThemeProvider } from './contexts/ThemeContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <LearningProvider>
          <App />
        </LearningProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>
);
