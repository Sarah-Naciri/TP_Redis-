require('dotenv').config();
const express = require('express');
const { connectMongoDB } = require('./config/mongodb');
const { connectRedis } = require('./config/redis');
const cacheMiddleware = require('./middleware/cache');
const productRoutes = require('./routes/products');

const app = express();
app.use(express.json());
app.use(cacheMiddleware);
app.use('/', productRoutes);

async function startServer() {
    try {
        await connectMongoDB();
        await connectRedis();

        const port = process.env.PORT || 3000;
        app.listen(port, () => {
            console.log(`Serveur démarré sur http://localhost:${port}`);
        });
    } catch (err) {
        console.log('Erreur au démarrage :', err);
        process.exit(1);
    }
}

startServer();
