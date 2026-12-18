# TP Redis - API Products

## Description

This project is a REST API developed with Node.js and Express. It uses MongoDB to store products and Redis to implement a caching system.

Products are retrieved from DummyJSON and stored in MongoDB. The API uses Redis to cache responses from the `/products` endpoint.

## Technologies

- Node.js
- Express.js
- MongoDB
- Redis
- JavaScript
- Postman

## Installation

Clone the repository:

```bash
git clone https://github.com/Sarah-Naciri/TP_Redis-.git
cd TP_Redis
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017
REDIS_URL=redis://localhost:6379
```

Start Redis and MongoDB before running the application.

Start the server:

```bash
npm run dev
```

## API Endpoints

### 1. Seed Products

`GET /seed/products`

Retrieves products from DummyJSON and inserts only the products that do not already exist in MongoDB.

### 2. Get Products

`GET /products?limit=10&skip=0`

Retrieves products with pagination.

## Redis Cache

The API uses Redis to cache responses from URLs starting with `/products`.

- `HIT`: Data retrieved from Redis.
- `MISS`: Data retrieved from MongoDB.
- Cache expiration: 60 seconds.

Each response includes:
- `products`
- `cache`
- `duration`

## Author

Sarah Naciri
