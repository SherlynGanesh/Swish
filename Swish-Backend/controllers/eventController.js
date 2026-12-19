import {
    getUpcomingEvents,
    createEvent
} from "../models/eventModel.js";

const showUpcomingEvents = async (req, res) => {
    try {
        const events = await getUpcomingEvents();

        res.status(200).json({
            success: true,
            events
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const addEvent = async (req, res) => {
    try {
        const { title, description, date, time, venue, registrationLink } = req.body;

        if (!title || !date || !venue) {
            return res.status(400).json({
                message: "Title, date and venue are required"
            });
        }

        const eventDate = new Date(date);

        if (isNaN(eventDate.getTime()) || eventDate < new Date()) {
            return res.status(400).json({
                message: "Please enter a valid upcoming date"
            });
        }

        const event = await createEvent({
            title,
            description: description || "",
            date: eventDate,
            time: time || "",
            venue,
            registrationLink: registrationLink || ""
        });

        res.status(201).json({
            success: true,
            message: "Event added successfully",
            event
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export { showUpcomingEvents, addEvent };