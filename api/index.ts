import { attachErrorMiddleware, createApiApp } from '../src/server/app.ts';

const app = createApiApp();
attachErrorMiddleware(app);

export default app;
