import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PrimeReactProvider } from 'primereact/api';
import App from './App'
import './index.css'

// PrimeReact Themes and Core
import "primereact/resources/themes/lara-dark-indigo/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

const root = document.getElementById('root');

if (root) {
    createRoot(root).render(
        <StrictMode>
            <PrimeReactProvider>
                <App />
            </PrimeReactProvider>
        </StrictMode>,
    )
}
