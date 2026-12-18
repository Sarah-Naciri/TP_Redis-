const { MongoClient } = require('mongodb');

const mongoClient = new MongoClient(process.env.MONGO_URI);

let db;

async function connectMongoDB() {
    await mongoClient.connect();

    db = mongoClient.db('redis_tp');

    // Évite les doublons de produits
    await db.collection('products').createIndex(
        { id: 1 },
        { unique: true }
    );

    console.log('MongoDB connected successfully');
}

function getDB() {
    return db;
}

module.exports = {
    connectMongoDB,
    getDB
};