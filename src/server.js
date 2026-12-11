import { criarApp } from './app.js';
const porta = process.env.PORT || 3000;
criarApp(process.env.DB_FILE || 'organiza.db').listen(porta, '0.0.0.0', () => console.log(`Organiza em http://localhost:${porta}`));
