const express = require('express');
const cors = require('cors');

const { initializeDatabase } = require('./database');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Pokemon Hunting Backend is running!');
});

app.use('/api/hunts', require('./routes/hunts'));

app.get('/api/health', (req, res) => {
    res.json({ status: 'running' });
});

async function startServer() {
    try {
        await initializeDatabase();

        app.listen(3000, '0.0.0.0', () => {
            console.log('Backend running on port 3000');
        });
    } catch (error) {
        console.error('Server startup failed:', error);
    }
}

startServer();
