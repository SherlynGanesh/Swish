import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URI);

let db;

const connectDB = async () => {
    try {
        await client.connect();

        db = client.db("swish");

        console.log("MongoDB Connected Successfully");

        return db;

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
    }
};

const getDB = () => db;

export { connectDB, getDB };