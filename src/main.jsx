import GainGaps from "./GainGaps.jsx";
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { captureSignupSource } from '@/lib/signupSource'

// Capture the arrival source before any redirect, so signup attribution survives it.
captureSignupSource()

ReactDOM.createRoot(document.getElementById('root')).render(
  <GainGaps><App /></GainGaps>
)