
const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET all books with search and pagination
router.get('/', async (req, res) => {
    try {
        const { author, genre } = req.query;

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));

        const filter = {};

        if (author) {
            filter.author = { $regex: author, $options: 'i' };
        }

        if (genre) {
            filter.genre = { $regex: genre, $options: 'i' };
        }

        const books = await Book.find(filter)
            .skip((page - 1) * limit)
            .limit(limit);

        const totalBooks = await Book.countDocuments(filter);

        res.status(200).json({
            totalBooks,
            currentPage: page,
            totalPages: Math.ceil(totalBooks / limit),
            books
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET a single book by ID
router.get('/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.status(200).json(book);
    } catch (error) {
        res.status(400).json({ message: 'Invalid book ID' });
    }
});

// POST a new book
router.post('/', async (req, res) => {
    try {
        const { title, author, genre, price, publishedDate, inStock } = req.body;

        if (!title || !author || price === undefined) {
            return res.status(400).json({
                message: 'Title, author and price are required'
            });
        }

        const book = new Book({
            title,
            author,
            genre,
            price,
            publishedDate,
            inStock
        });

        const savedBook = await book.save();
        res.status(201).json(savedBook);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update a book

// PUT update a book
router.put('/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: 'Book not found'
            });
        }

        const allowedFields = [
            'title',
            'author',
            'genre',
            'price',
            'publishedDate',
            'inStock'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                book[field] = req.body[field];
            }
        });

        const updatedBook = await book.save();

        res.status(200).json(updatedBook);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// DELETE a book
router.delete('/:id', async (req, res) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.status(200).json({
            message: 'Book deleted successfully'
        });

    } catch (error) {
        res.status(400).json({ message: 'Invalid book ID' });
    }
});

module.exports = router;
