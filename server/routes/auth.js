const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/signup
router.post('/signup', (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        const existing = db.findUserByEmailOrUsername(email, username);
        if (existing) {
            return res.status(409).json({ error: 'User with this email or username already exists.' });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);
        const user = db.createUser(username, email, hashedPassword);

        db.setUserPreferences(user.id, []);

        const token = jwt.sign(
            { id: user.id, username, email, role: 'user' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            token,
            user: { id: user.id, username, email, role: 'user' }
        });
    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).json({ error: 'Server error during signup.' });
    }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const user = db.findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: { id: user.id, username: user.username, email: user.email, role: user.role }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error during login.' });
    }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
    try {
        const user = db.findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }
        const prefs = db.getUserPreferences(req.user.id);
        res.json({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            created_at: user.created_at,
            preferences: prefs ? prefs.sectors : []
        });
    } catch (err) {
        console.error('Me error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
});

// PUT /api/auth/preferences
router.put('/preferences', authMiddleware, (req, res) => {
    try {
        const { sectors } = req.body;
        if (!Array.isArray(sectors)) {
            return res.status(400).json({ error: 'Sectors must be an array.' });
        }
        db.setUserPreferences(req.user.id, sectors);
        res.json({ message: 'Preferences updated.', sectors });
    } catch (err) {
        console.error('Preferences error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
});

module.exports = router;
