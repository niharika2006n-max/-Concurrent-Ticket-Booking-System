const redisClient = require("./redisClient");
const { v4: uuidv4 } = require("uuid");

const LOCK_TIME = 60; // seconds

exports.bookSeat = async (req, res) => {
    const seatId = req.params.seatId;
    const userId = uuidv4();

    const lockKey = `seat_lock:${seatId}`;

    const isLocked = await redisClient.set(lockKey, userId, {
        NX: true,
        EX: LOCK_TIME
    });

    if (!isLocked) {
        return res.json({
            success: false,
            message: "Seat already locked or booked"
        });
    }

    res.json({
        success: true,
        message: "Seat locked for booking",
        userId: userId
    });
};

exports.confirmBooking = async (req, res) => {
    const { seatId, userId } = req.body;

    const lockKey = `seat_lock:${seatId}`;
    const currentLock = await redisClient.get(lockKey);

    if (currentLock !== userId) {
        return res.json({
            success: false,
            message: "Lock expired or invalid user"
        });
    }

    await redisClient.del(lockKey);

    await redisClient.set(`seat_booked:${seatId}`, userId);

    res.json({
        success: true,
        message: "Seat booked successfully"
    });
};

exports.getSeatStatus = async (req, res) => {
    const seatId = req.params.seatId;

    const booked = await redisClient.get(`seat_booked:${seatId}`);
    const locked = await redisClient.get(`seat_lock:${seatId}`);

    res.json({
        seatId,
        booked: booked ? true : false,
        locked: locked ? true : false
    });
};