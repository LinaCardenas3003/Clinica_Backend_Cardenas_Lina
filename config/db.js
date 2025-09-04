import { MongoClient } from 'mongodb';

let db = null;

export const connectDB = async () => {
  try {
    const client = new MongoClient('mongodb://localhost:27017');
    await client.connect();
    db = client.db('clinica');
    console.log('Base de datos conectada exitosamente');
    return db;
  } catch (error) {
    console.error('Error conectando a la base de datos:', error);
    throw error;
  }
};

export const getDB = () => {
  if (!db) {
    throw new Error('Base de datos no conectada. Llame a connectDB() primero.');
  }
  return db;
};

export { db }; 