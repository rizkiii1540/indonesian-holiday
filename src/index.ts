/**
 * Indonesian Calendar Holiday API
 * Main entry point
 */

import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import holidayRoutes from './routes/holidays.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
});

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});

// API info endpoint
app.get('/api', (_req: Request, res: Response) => {
    res.json({
        name: 'Indonesian Calendar Holiday API',
        version: '1.0.0',
        description: 'REST API for Indonesian national holidays',
        source: 'https://www.tanggalan.com/',
        endpoints: {
            'GET /api/health': 'Health check',
            'GET /api/holidays/:year': 'Get all holidays for a year',
            'GET /api/holidays/:year/:month': 'Get holidays for a specific month',
            'GET /api/holidays/check/:date': 'Check if a date is a holiday',
            'GET /api/holidays/range?start=YYYY-MM-DD&end=YYYY-MM-DD': 'Get holidays in date range',
            'GET /api/holidays/next?from=YYYY-MM-DD': 'Get next upcoming holiday',
        },
    });
});

// Holiday routes
app.use('/api/holidays', holidayRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        data: null,
    });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error:', err.message);
    res.status(500).json({
        success: false,
        error: err.message || 'Internal server error',
        data: null,
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🗓️  Indonesian Calendar Holiday API`);
    console.log(`📍 Running at http://localhost:${PORT}`);
    console.log(`📚 API docs at http://localhost:${PORT}/api`);
    console.log(`🏥 Health check at http://localhost:${PORT}/api/health`);
});

export default app;
