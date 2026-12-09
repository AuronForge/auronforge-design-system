import { createRoot } from 'react-dom/client';
import '@auronforge/react';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento raiz ausente');

createRoot(root).render(
  <main>
    <h1>AuronForge — consumidor de teste</h1>
    <p>Workspace preparado. Componentes e adapter ainda não implementados.</p>
    <p>As provas de formulários e integração React serão realizadas em T03/T04.</p>
  </main>
);
