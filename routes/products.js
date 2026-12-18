const express = require('express');
const router = express.Router();
const { getDB } = require('../config/mongodb');
const { redisClient } = require('../config/redis');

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

module.exports = router;
