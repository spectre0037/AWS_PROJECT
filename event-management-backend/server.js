const express = require('express');
const cors = require('cors');
require('dotenv').config();
require('./config/database');

const app = express();

const corsOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '*')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: corsOrigins.includes('*') ? '*' : corsOrigins,
    credentials: false
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth', require('./routes/authRoutes'));

app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use((error, req, res, next) => {
    console.error(error);
    res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || 'Internal Server Error'
    });
});

const pool = require('./config/database');

app.get('/', (req, res) => {
    res.send('Event Management Backend Running');
});

app.get('/health', (req, res) => {
    res.json({
        status: 'OK'
    });
});

app.get('/test-db', async (req, res) => {
    try {

        const result = await pool.query('SELECT NOW()');

        res.json({
            success: true,
            time: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            error: error.message
        });

    }
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

function shutdown(signal) {
    console.log(`${signal} received, shutting down...`);
    server.close(() => {
        process.exit(0);
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));