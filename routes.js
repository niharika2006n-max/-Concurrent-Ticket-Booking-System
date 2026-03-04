const express = require("express");
const router = express.Router();

const seatController = require("./seatController");

router.post("/lock/:seatId", seatController.bookSeat);

router.post("/confirm", seatController.confirmBooking);

router.get("/status/:seatId", seatController.getSeatStatus);

module.exports = router;