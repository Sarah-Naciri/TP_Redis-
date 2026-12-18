const { createClient } = require('redis');

const redisClient = createClient({
    url: process.env.REDIS_URL
});

redisClient.on('error', (err) => {
    console.log('Erreur Redis :', err);
});

async function connectRedis() {
    await redisClient.connect();
    console.log('Redis connecté');
}

module.exports = { redisClient, connectRedis };
