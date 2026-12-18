const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGO_URI);
let db;

async function connectMongoDB() {
    await client.connect();
    db = client.db('redis_tp');
    console.log('MongoDB connecté');
}

function getDB() {
    return db;
}

module.exports = { connectMongoDB, getDB };
