import express from 'express';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { init } from './store.js';
import taskRoutes from './routes/tasks.js';
import planRoutes from './routes/plans.js';
import labelRoutes from './routes/labels.js';
import userRoutes from './routes/users.js';
import settingsRoutes from './routes/settings.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.use('/api/tasks', taskRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/labels', labelRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingsRoutes);

// Serve static build in production
if (process.env.NODE_ENV === 'production') {
  const clientDist = join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(join(clientDist, 'index.html')));
}

await init();
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
