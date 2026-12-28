import { ENV } from './config.js';
import { buildServer } from './server.js';

const { app } = buildServer();

app.listen({ port: ENV.port, host: '0.0.0.0' })
  .then(() => {
    console.log(`RKS Astro v3.0 API running on http://localhost:${ENV.port} (Zero Ads, mode=${ENV.aiMode})`);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
