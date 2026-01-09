/**
 * Holiday Routes
 * REST API endpoints for Indonesian holiday data
 */

import { Router, type Request, type Response } from 'express';
import type { ApiResponse, ResponseMeta } from '../types/holiday.js';
import {
    getHolidaysByYear,
    getHolidaysByMonth,
    checkHoliday,
    getHolidaysInRange,
    getNextHoliday,
} from '../services/holidayService.js';

const router = Router();

/**
 * Helper to create API response
 */
function createResponse<T>(
    data: T,
    meta?: Partial<ResponseMeta>
): ApiResponse<T> {
    return {
        success: true,
        data,
        meta: meta ? {
            count: Array.isArray(data) ? data.length : 1,
            source: 'tanggalan.com',
            fetchedAt: new Date().toISOString(),
            ...meta,
        } : undefined,
    };
}

/**
 * Helper to create error response
 */
function createErrorResponse(error: string): ApiResponse<null> {
    return {
        success: false,
        data: null,
        error,
    };
}

// ========================================
// STATIC ROUTES (must come before dynamic routes)
// ========================================

/**
 * GET /api/holidays/range
 * Get holidays within a date range
 * Query params: start (YYYY-MM-DD), end (YYYY-MM-DD)
 */
router.get('/range', async (req: Request, res: Response) => {
    try {
        const { start, end } = req.query;

        if (!start || !end) {
            res.status(400).json(createErrorResponse('Missing start or end query parameters.'));
            return;
        }

        const startDate = String(start);
        const endDate = String(end);

        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
            res.status(400).json(createErrorResponse('Invalid date format. Use YYYY-MM-DD.'));
            return;
        }

        if (startDate > endDate) {
            res.status(400).json(createErrorResponse('Start date must be before or equal to end date.'));
            return;
        }

        const holidays = await getHolidaysInRange(startDate, endDate);

        res.json(createResponse(holidays, { count: holidays.length }));
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(500).json(createErrorResponse(message));
    }
});

/**
 * GET /api/holidays/next
 * Get the next upcoming holiday
 * Query params: from (YYYY-MM-DD, optional, defaults to today)
 */
router.get('/next', async (req: Request, res: Response) => {
    try {
        let fromDate = String(req.query.from || '');

        if (!fromDate) {
            // Default to today
            const today = new Date();
            fromDate = today.toISOString().split('T')[0];
        }

        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
            res.status(400).json(createErrorResponse('Invalid date format. Use YYYY-MM-DD.'));
            return;
        }

        const holiday = await getNextHoliday(fromDate);

        if (holiday) {
            res.json(createResponse(holiday));
        } else {
            res.json(createResponse(null, { count: 0 }));
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(500).json(createErrorResponse(message));
    }
});

/**
 * GET /api/holidays/check/:date
 * Check if a specific date is a holiday
 */
router.get('/check/:date', async (req: Request, res: Response) => {
    try {
        const { date } = req.params;

        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            res.status(400).json(createErrorResponse('Invalid date format. Use YYYY-MM-DD.'));
            return;
        }

        const holiday = await checkHoliday(date);

        if (holiday) {
            res.json(createResponse({
                isHoliday: true,
                holiday,
            }));
        } else {
            res.json(createResponse({
                isHoliday: false,
                holiday: null,
            }));
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(500).json(createErrorResponse(message));
    }
});

// ========================================
// DYNAMIC ROUTES (with parameters)
// ========================================

/**
 * GET /api/holidays/:year
 * Get all holidays for a specific year
 */
router.get('/:year', async (req: Request, res: Response) => {
    try {
        const year = parseInt(req.params.year, 10);

        if (isNaN(year) || year < 2000 || year > 2100) {
            res.status(400).json(createErrorResponse('Invalid year. Must be between 2000 and 2100.'));
            return;
        }

        const holidays = await getHolidaysByYear(year);

        res.json(createResponse(holidays, { year, count: holidays.length }));
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(500).json(createErrorResponse(message));
    }
});

/**
 * GET /api/holidays/:year/:month
 * Get holidays for a specific month
 */
router.get('/:year/:month', async (req: Request, res: Response) => {
    try {
        const year = parseInt(req.params.year, 10);
        const month = parseInt(req.params.month, 10);

        if (isNaN(year) || year < 2000 || year > 2100) {
            res.status(400).json(createErrorResponse('Invalid year. Must be between 2000 and 2100.'));
            return;
        }

        if (isNaN(month) || month < 1 || month > 12) {
            res.status(400).json(createErrorResponse('Invalid month. Must be between 1 and 12.'));
            return;
        }

        const holidays = await getHolidaysByMonth(year, month);

        res.json(createResponse(holidays, { year, month, count: holidays.length }));
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(500).json(createErrorResponse(message));
    }
});

export default router;
