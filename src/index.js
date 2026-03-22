const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
const { getWalletBlockchainData } = require('./utils/blockchainService');
const dbHandler = require('./config/dbHandler');

require('dotenv').config();

const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3001;
const SAMPLE_ADDRESS = '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';

function sendSuccess(res, data, statusCode = 200) {
    return res.status(statusCode).json({
        success: true,
        data,
    });
}

function sendError(res, statusCode, message) {
    return res.status(statusCode).json({
        success: false,
        error: message,
    });
}

function logBlockchainResult(data) {
    console.log('Fetched blockchain data:', JSON.stringify(data, null, 2));
}

(async () => {
    const getPort = (await import('get-port')).default; // dynamic import
    const finalPort = await getPort({ port: DEFAULT_PORT });

    console.log(`Port ${finalPort} is free. Ready to start server.`);

    // Middleware
    app.use(cors({ origin: `http://localhost:${finalPort}` }));
    app.use(express.json());
    app.use(morgan('dev'));

    // Routes
    app.get('/', (req, res) => {
        return sendSuccess(res, {
            message: 'Backend is running',
            endpoints: {
                yogeshApiTest: `/yogeshApiTest?address=${SAMPLE_ADDRESS}`,
            },
        });
    });

    app.use('/api/items', require('./routes/items'));
    app.use('/api/stats', require('./routes/stats'));

    app.get('/yogeshApiTest', async (req, res) => {
        const address = typeof req.query.address === 'string' ? req.query.address.trim() : '';

        if (!address) {
            return sendError(res, 400, 'Query parameter "address" is required');
        }

        try {
            const data = await getWalletBlockchainData(address);
            console.log('Blockchain data fetched successfully');
            logBlockchainResult(data);
            return sendSuccess(res, data);
        } catch (error) {
            console.error('Failed to fetch blockchain data:', error.message);
            return sendError(res, error.statusCode || 500, error.message || 'Failed to fetch blockchain data');
        }
    });

    dbHandler.connect();

    // Serve static files in production
    if (process.env.NODE_ENV === 'production') {
        app.use(express.static('client/build'));
        app.get('*', (req, res) => {
            res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
        });
    }

    app.use((err, req, res, next) => {
        console.error('Unhandled server error:', err);
        return sendError(res, err.status || 500, err.message || 'Internal server error');
    });

    // Start server
    app.listen(finalPort, () => {
        console.log(`Backend running on http://localhost:${finalPort}`);
    });
})();
