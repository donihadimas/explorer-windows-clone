import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

// Font Awesome imports
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faUserSecret } from '@fortawesome/free-solid-svg-icons'

// Add icons to the library
library.add(faUserSecret)

import App from './App.vue'
import router from './router'

const app = createApp(App)

// Register Font Awesome component globally
app.component('font-awesome-icon', FontAwesomeIcon)

app.use(createPinia())
app.use(router)

app.mount('#app')
