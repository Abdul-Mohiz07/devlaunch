import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ConnectionNotice } from './components/ConnectionNotice';
import { stayConnected } from './lib/api';

stayConnected();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <ConnectionNotice />
  </StrictMode>
);
