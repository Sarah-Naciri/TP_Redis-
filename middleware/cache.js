const { redisClient } = require('../config/redis');

async function cacheMiddleware(req, res, next) {
    try {
        req.startTime = Date.now();

        // Vérifier le cache uniquement pour les URLs commençant par /products
        if (!req.originalUrl.startsWith('/products')) {
            return next();
        }

        const cachedData = await redisClient.get(req.originalUrl);

        if (cachedData) {
            return res.json({
                products: JSON.parse(cachedData),
                cache: 'HIT',
                duration: `${Date.now() - req.startTime} ms`
            });
        }

        next();
    } catch (err) {
        console.log('Erreur cache :', err);
        next();
    }
}

module.exports = cacheMiddleware;
