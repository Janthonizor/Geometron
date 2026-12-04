import { App } from './Engine/App.js';

const app = new App();
app.initialize();
app.start();
window.addEventListener('beforeunload', () => app.dispose(), { once: true });