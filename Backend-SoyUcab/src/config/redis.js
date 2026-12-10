const { createClient } = require('redis');

const redisClient = createClient({
  url: process.env.REDIS_URL
});

redisClient.on('error', (err) => {
  console.error('[REDIS] Error en cliente:', err.message);
});

(async () => {
  if (process.env.REDIS_URL) {
    try {
      await redisClient.connect();
      console.log('[REDIS] Conectado exitosamente');
    } catch (err) {
      console.error('[REDIS] No se pudo conectar, continuando sin caché:', err.message);
    }
  } else {
    console.log('[REDIS] REDIS_URL no configurada, modo sin caché');
  }
})();

module.exports = redisClient;