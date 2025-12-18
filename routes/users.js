const express = require("express");
const users = require("../Data/users.json");

const router = express.Router();

/**
 * GET all users
 */
router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        data: users
    });
});

/**
 * CREATE user
 */
router.post("/", (req, res) => {
    const { id, name, surname, email, subscriptionType, subscriptionDate } = req.body;

    if (!id || !name || !surname || !email || !subscriptionType || !subscriptionDate) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required fields"
        });
    }

    const exists = users.find(u => u.id == id);
    if (exists) {
        return res.status(409).json({
            success: false,
            message: `User already exists with id ${id}`
        });
    }

    users.push({ id, name, surname, email, subscriptionType, subscriptionDate });

    res.status(201).json({
        success: true,
        message: "User created successfully"
    });
});

/**
 * SUBSCRIPTION DETAILS (must be above :id)
 */
router.get("/subscription-details/:id", (req, res) => {
    const { id } = req.params;

    const user = users.find(u => u.id == id);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: `User not found with id ${id}`
        });
    }

    const toDays = (date) =>
        Math.floor(new Date(date).getTime() / (1000 * 60 * 60 * 24));

    const validity = {
        basic: 90,
        standard: 180,
        premium: 365
    };

    const start = toDays(user.subscriptionDate);
    const today = toDays(new Date());
    const expiry = start + validity[user.subscriptionType];
    const daysLeft = expiry - today;

    const returned = user.returnDate ? toDays(user.returnDate) <= today : true;

    const fine = !returned
        ? expiry < today ? 200 : 100
        : 0;

    res.status(200).json({
        success: true,
        data: {
            id: user.id,
            name: `${user.name} ${user.surname}`,
            subscriptionType: user.subscriptionType,
            subscriptionExpired: expiry < today,
            subscriptionDaysLeft: daysLeft > 0 ? daysLeft : 0,
            bookStatus: returned ? "Returned" : "Not Returned",
            fine
        }
    });
});

/**
 * GET user by ID
 */
router.get("/:id", (req, res) => {
    const { id } = req.params;
    const user = users.find(u => u.id == id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: `User not found with id ${id}`
        });
    }

    res.status(200).json({
        success: true,
        data: user
    });
});

/**
 * UPDATE user
 */
router.put("/:id", (req, res) => {
    const { id } = req.params;
    const index = users.findIndex(u => u.id == id);

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: `User not found with id ${id}`
        });
    }

    const allowed = ["name", "surname", "email", "subscriptionType", "subscriptionDate"];
    allowed.forEach(field => {
        if (req.body[field] !== undefined) {
            users[index][field] = req.body[field];
        }
    });

    res.status(200).json({
        success: true,
        message: "User updated successfully",
        data: users[index]
    });
});

/**
 * DELETE user
 */
router.delete("/:id", (req, res) => {
    const { id } = req.params;
    const index = users.findIndex(u => u.id == id);

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: `User not found with id ${id}`
        });
    }

    users.splice(index, 1);

    res.status(200).json({
        success: true,
        message: "User deleted successfully"
    });
});

module.exports = router;
