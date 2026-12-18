const express = require('express');
const router = express.Router();
const { getDB } = require('../config/mongodb');
const { redisClient } = require('../config/redis');
const cacheProducts = require('../middleware/cache');

// Seed products
router.get('/seed/products', async (req, res) => {
    try {
        // 1. Récupérer les produits depuis DummyJSON
        const response = await fetch(
            'https://dummyjson.com/products?limit=0'
        );

        if (!response.ok) {
            throw new Error('Failed to fetch DummyJSON products');
        }

        const data = await response.json();
        const products = data.products;

        // 2. Accéder à la collection MongoDB
        const db = getDB();
        const collection = db.collection('products');

        // 3. Préparer les opérations d'insertion
        const operations = products.map(product => ({
            updateOne: {
                filter: { id: product.id },
                update: { $setOnInsert: product },
                upsert: true
            }
        }));

        // 4. Insérer uniquement les produits inexistants
        const result = await collection.bulkWrite(operations);

        // 5. Invalider le cache des produits
        const keys = await redisClient.keys('products:*');
        if (keys.length > 0) {
            await redisClient.del(keys);
        }

        // 6. Envoyer la réponse
        res.json({
            message: 'Products seeded successfully',
            totalProducts: products.length,
            insertedProducts: result.upsertedCount
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to seed products' });
    }
});

// Get products with pagination and Redis cache
router.get('/products', cacheProducts, async (req, res, next) => {
    try {
        // 1. Récupérer les paramètres
        const limit = Number(req.query.limit ?? 10);
        const skip = Number(req.query.skip ?? 0);

        // 2. Vérifier les paramètres
        if (
            !Number.isInteger(limit) ||
            !Number.isInteger(skip) ||
            limit < 1 ||
            limit > 100 ||
            skip < 0
        ) {
            return res.status(400).json({
                error: 'Invalid limit or skip'
            });
        }

        // 3. Récupérer les produits depuis MongoDB
        const db = getDB();

        const products = await db.collection('products')
            .find({})
            .skip(skip)
            .limit(limit)
            .toArray();

        // 4. Enregistrer les produits dans Redis
        await redisClient.setEx(
            res.locals.cacheKey,
            60,
            JSON.stringify(products)
        );

        // 5. Calculer la durée
        const duration = (
            performance.now() - res.locals.startTime
        ).toFixed(2);

        // 6. Retourner la réponse
        res.json({
            products,
            cache: 'MISS',
            duration: `${duration} ms`
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
