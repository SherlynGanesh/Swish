import mongoose from "mongoose";

const getEventsCollection = () => {
    return mongoose.connection.db.collection("events");
};

const getUpcomingEvents = async () => {
    return await getEventsCollection()
        .find({
            date: { $gte: new Date() }
        })
        .sort({ date: 1 })
        .toArray();
};

const createEvent = async (eventData) => {
    const collection = getEventsCollection();

    const result = await collection.insertOne({
        ...eventData,
        createdAt: new Date()
    });

    return await collection.findOne({
        _id: result.insertedId
    });
};

export { getUpcomingEvents, createEvent };