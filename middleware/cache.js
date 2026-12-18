const { redisClient } = require('../config/redis');

async function cacheProducts(req, res, next) {
    try {
        // On commence à mesurer la durée
        const start = performance.now();

        // La clé dépend de l'URL complète
        const cacheKey = `products:${req.originalUrl}`;

        // Vérifier si les données existent dans Redis
        const cachedData = await redisClient.get(cacheKey);

        if (cachedData) {
            const duration = (
                performance.now() - start
            ).toFixed(2);

            return res.json({
                products: JSON.parse(cachedData),
                cache: 'HIT',
                duration: `${duration} ms`
            });
        }

        // Si les données ne sont pas dans Redis
        // On continue vers le contrôleur
        res.locals.startTime = start;
        res.locals.cacheKey = cacheKey;
        res.locals.cacheStatus = 'MISS';

        next();

    } catch (error) {
        next(error);
    }
}

module.exports = cacheProducts;
