import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Display fonts for text overlay presets
import '@fontsource/bebas-neue'
import '@fontsource/oswald'
import '@fontsource/oswald/700.css'
import '@fontsource/montserrat'
import '@fontsource/montserrat/700.css'
import '@fontsource/poppins'
import '@fontsource/poppins/700.css'
import '@fontsource/raleway'
import '@fontsource/raleway/700.css'
import '@fontsource/space-grotesk'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/inter'
import '@fontsource/inter/700.css'
import '@fontsource/playfair-display'
import '@fontsource/playfair-display/700-italic.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
