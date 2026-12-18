require('dotenv').config();

const express = require('express');
const { connectMongoDB } = require('./config/mongodb');
const { connectRedis } = require('./config/redis');

const app = express();

app.use(express.json());

async function startServer() {
    try {
        await connectMongoDB();
        await connectRedis();

        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });

    } catch (error) {
        console.error('Startup error:', error);
        process.exit(1);
    }
}

startServer();