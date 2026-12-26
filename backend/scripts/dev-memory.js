// Runs the API against a throwaway in-memory MongoDB, so the project can be
// tried without an Atlas account. All data is lost when the process stops.
import { randomBytes } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri('social');
process.env.JWT_SECRET ??= randomBytes(32).toString('hex');
await import('../src/server.js');
