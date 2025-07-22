import React from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';  // ✅ Keep Bootstrap import
import './index.css';
import App from './App.jsx';
import './styles/dashboard.css'; // ✅ or './App.js' depending on your file

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
