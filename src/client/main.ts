import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import '../index.css';

// --- Pages ---
const Home = () => import('./pages/Home.vue');
const Detail = () => import('./pages/Detail.vue');

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/detail/:id', component: Detail },
  ],
});

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount('#root');
