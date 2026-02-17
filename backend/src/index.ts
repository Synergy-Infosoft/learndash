import app from './app';
import { env } from './config/env';

const start = async () => {
  try {
    app.listen(env.PORT, () => {
      console.log(`🚀 Server running on port ${env.PORT}`);
      console.log(`📊 Health check: http://localhost:${env.PORT}/api/health`);
      console.log(`🔧 Mock services: ${env.USE_MOCK_SERVICES ? 'ENABLED' : 'DISABLED'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

start();
