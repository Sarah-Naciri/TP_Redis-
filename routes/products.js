const express = require('express');
const router = express.Router();
const { getDB } = require('../config/mongodb');
const { redisClient } = require('../config/redis');

// Ajouter tous les produits de DummyJSON dans MongoDB s'ils n'existent pas
router.get('/seed/products', async (req, res) => {
    try {
        const response = await fetch('https://dummyjson.com/products?limit=0');
        const data = await response.json();

        const db = getDB();
        const collection = db.collection('products');

        let inserted = 0;

        for (const product of data.products) {
            const exists = await collection.findOne({ id: product.id });
            if (!exists) {
                await collection.insertOne(product);
                inserted++;
            }
        }

        res.json({
            message: 'Produits ajoutés avec succès',
            totalProducts: data.products.length,
            insertedProducts: inserted
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Erreur lors du seed des produits' });
    }
});

// Récupérer les produits avec limit, skip et cache Redis
router.get('/products', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const skip = parseInt(req.query.skip) || 0;

        const db = getDB();
        const products = await db.collection('products')
            .find()
            .skip(skip)
            .limit(limit)
            .toArray();

        // Mettre en cache dans Redis pour 60 secondes
        await redisClient.setEx(req.originalUrl, 60, JSON.stringify(products));

        res.json({
            products,
            cache: 'MISS',
            duration: `${Date.now() - req.startTime} ms`
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
    }
});

module.exports = router;
