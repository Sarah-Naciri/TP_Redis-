const redis = require('redis');

const redisClient = redis.createClient({
    url: process.env.REDIS_URL
});

redisClient.on('error', (err) => {
    console.error('Redis error:', err);
});

async function connectRedis() {
    await redisClient.connect();

    console.log('Redis connected successfully');
}

module.exports = {
    redisClient,
    connectRedis
};