import {hydrateRoot} from 'react-dom/client'
import '@fontsource-variable/source-serif-4/opsz.css'
import '@fontsource-variable/source-serif-4/opsz-italic.css'
import '@fontsource-variable/inter/wght.css'
import App from './App'
import './styles.css'
import './boot'
// index.html holds the pre-rendered header and opening (App's state before the data arrive); hydrate it in place.
hydrateRoot(document.getElementById('root')!, <App/>)
