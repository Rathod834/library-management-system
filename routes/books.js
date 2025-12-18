const express = require("express");
const books = require("../Data/books.json");
const users = require("../Data/users.json");

const router = express.Router();

/**
 * GET all books
 */
router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        data: books
    });
});

/**
 * GET book by ID
 */
router.get("/:id", (req, res) => {
    const id = Number(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid book ID"
        });
    }

    const book = books.find(b => b.id === id);
    if (!book) {
        return res.status(404).json({
            success: false,
            message: `Book not found with id ${id}`
        });
    }

    res.status(200).json({
        success: true,
        data: book
    });
});

/**
 * CREATE book
 */
router.post("/", (req, res) => {
    const { id, name, author, genre, price, publisher } = req.body;

    if (!id || !name || !author || !genre || !price || !publisher) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required fields"
        });
    }

    const bookId = Number(id);
    if (books.find(b => b.id === bookId)) {
        return res.status(409).json({
            success: false,
            message: `Book already exists with id ${bookId}`
        });
    }

    books.push({ id: bookId, name, author, genre, price, publisher });

    res.status(201).json({
        success: true,
        message: "Book created successfully"
    });
});

/**
 * UPDATE book
 */
router.put("/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = books.findIndex(b => b.id === id);

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: `Book not found with id ${id}`
        });
    }

    books[index] = { ...books[index], ...req.body };

    res.status(200).json({
        success: true,
        message: "Book updated successfully",
        data: books[index]
    });
});

/**
 * DELETE book
 */
router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = books.findIndex(b => b.id === id);

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: `Book not found with id ${id}`
        });
    }

    books.splice(index, 1);

    res.status(200).json({
        success: true,
        message: "Book deleted successfully"
    });
});

/**
 * GET issued books
 */
router.get("/issued/for-users", (req, res) => {
    const issuedBooks = [];

    users.forEach(user => {
        if (user.issuedBooks) {
            const book = books.find(b => b.id === user.issuedBooks);
            if (book) {
                issuedBooks.push({
                    ...book,
                    issuedBy: user.name,
                    issuedDate: user.issuedDate,
                    returnDate: user.returnDate
                });
            }
        }
    });

    if (issuedBooks.length === 0) {
        return res.status(404).json({
            success: false,
            message: "No books issued yet"
        });
    }

    res.status(200).json({
        success: true,
        data: issuedBooks
    });
});

module.exports = router;
