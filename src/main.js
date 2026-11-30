import { createApp } from 'vue';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import 'vuetify/styles';
import toastr from 'toastr';
import 'toastr/build/toastr.min.css';
import App from './App.vue';

const app = createApp(App);
app.use(createVuetify({ components, directives })).mount('#app');
