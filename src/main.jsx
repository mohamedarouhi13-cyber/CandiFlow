import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './style.css'
import './portfolio.css'

import { Boundary, Feedback } from './Feedback'
import './finish.css'
createRoot(document.getElementById('root')).render(
  <Boundary>
    <Feedback>
      <App />
    </Feedback>
  </Boundary>,
)
