import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

console.log('[Main] Starting app initialization');

const root = document.getElementById('root');
console.log('[Main] Root element found:', !!root);

if (root) {
  try {
    console.log('[Main] Creating React root');
    createRoot(root).render(<App />);
    console.log('[Main] React app rendered successfully');
  } catch (error) {
    console.error('[Main] Error rendering React app:', error);
    root.innerHTML = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h1>GenAI Curriculum Generator</h1>
        <div style="color: red;">
          <p>Error loading the application. Check the browser console for details.</p>
          <p>Error: ${error instanceof Error ? error.message : 'Unknown error'}</p>
        </div>
      </div>
    `;
  }
} else {
  console.error('[Main] Root element not found!');
  document.body.innerHTML = '<h1 style="color: red;">ERROR: Root element not found!</h1>';
}
