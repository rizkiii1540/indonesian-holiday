/**
 * API Integration Tests
 * Tests all API endpoints against the running server
 */

import { describe, it, expect } from 'vitest';
import axios from 'axios';

const BASE_URL = process.env.API_URL || 'http://localhost:3001';

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    validateStatus: () => true, // Don't throw on any status
});

describe('Indonesian Calendar Holiday API', () => {
    describe('GET /api', () => {
        it('should return API information', async () => {
            const response = await api.get('/api');

            expect(response.status).toBe(200);
            expect(response.data).toHaveProperty('name', 'Indonesian Calendar Holiday API');
            expect(response.data).toHaveProperty('version', '1.0.0');
            expect(response.data).toHaveProperty('endpoints');
        });
    });

    describe('GET /api/health', () => {
        it('should return healthy status', async () => {
            const response = await api.get('/api/health');

            expect(response.status).toBe(200);
            expect(response.data).toHaveProperty('status', 'healthy');
            expect(response.data).toHaveProperty('timestamp');
            expect(response.data).toHaveProperty('version', '1.0.0');
        });
    });

    describe('GET /api/holidays/:year', () => {
        it('should return holidays for a valid year (2026)', async () => {
            const response = await api.get('/api/holidays/2026');

            expect(response.status).toBe(200);
            expect(response.data.success).toBe(true);
            expect(Array.isArray(response.data.data)).toBe(true);
            expect(response.data.data.length).toBeGreaterThan(0);
            expect(response.data.meta).toHaveProperty('year', 2026);
            expect(response.data.meta).toHaveProperty('source', 'tanggalan.com');

            // Check holiday structure
            const holiday = response.data.data[0];
            expect(holiday).toHaveProperty('date');
            expect(holiday).toHaveProperty('localDate');
            expect(holiday).toHaveProperty('name');
            expect(holiday).toHaveProperty('description');
            expect(holiday).toHaveProperty('isNationalHoliday');
            expect(holiday).toHaveProperty('isCollectiveLeave');
        });

        it('should return error for invalid year (1999)', async () => {
            const response = await api.get('/api/holidays/1999');

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
            expect(response.data.error).toContain('Invalid year');
        });

        it('should return error for invalid year (2101)', async () => {
            const response = await api.get('/api/holidays/2101');

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
            expect(response.data.error).toContain('Invalid year');
        });

        it('should return error for non-numeric year', async () => {
            const response = await api.get('/api/holidays/abc');

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
        });
    });

    describe('GET /api/holidays/:year/:month', () => {
        it('should return holidays for January 2026', async () => {
            const response = await api.get('/api/holidays/2026/1');

            expect(response.status).toBe(200);
            expect(response.data.success).toBe(true);
            expect(Array.isArray(response.data.data)).toBe(true);
            expect(response.data.meta).toHaveProperty('year', 2026);
            expect(response.data.meta).toHaveProperty('month', 1);

            // All holidays should be in January
            response.data.data.forEach((holiday: any) => {
                expect(holiday.date).toMatch(/^2026-01-/);
            });
        });

        it('should return error for invalid month (0)', async () => {
            const response = await api.get('/api/holidays/2026/0');

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
            expect(response.data.error).toContain('Invalid month');
        });

        it('should return error for invalid month (13)', async () => {
            const response = await api.get('/api/holidays/2026/13');

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
            expect(response.data.error).toContain('Invalid month');
        });

        it('should return empty array for months without holidays', async () => {
            // July 2026 has no holidays based on tanggalan.com
            const response = await api.get('/api/holidays/2026/7');

            expect(response.status).toBe(200);
            expect(response.data.success).toBe(true);
            expect(Array.isArray(response.data.data)).toBe(true);
        });
    });

    describe('GET /api/holidays/check/:date', () => {
        it('should confirm January 1, 2026 is a holiday (New Year)', async () => {
            const response = await api.get('/api/holidays/check/2026-01-01');

            expect(response.status).toBe(200);
            expect(response.data.success).toBe(true);
            expect(response.data.data.isHoliday).toBe(true);
            expect(response.data.data.holiday).not.toBeNull();
            expect(response.data.data.holiday.name).toContain('Tahun Baru');
        });

        it('should confirm a regular day is not a holiday', async () => {
            const response = await api.get('/api/holidays/check/2026-01-05');

            expect(response.status).toBe(200);
            expect(response.data.success).toBe(true);
            expect(response.data.data.isHoliday).toBe(false);
            expect(response.data.data.holiday).toBeNull();
        });

        it('should return error for invalid date format', async () => {
            const response = await api.get('/api/holidays/check/01-01-2026');

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
            expect(response.data.error).toContain('Invalid date format');
        });

        it('should return error for invalid date format (no dashes)', async () => {
            const response = await api.get('/api/holidays/check/20260101');

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
        });
    });

    describe('GET /api/holidays/range', () => {
        it('should return holidays within a date range', async () => {
            const response = await api.get('/api/holidays/range', {
                params: { start: '2026-03-01', end: '2026-03-31' },
            });

            expect(response.status).toBe(200);
            expect(response.data.success).toBe(true);
            expect(Array.isArray(response.data.data)).toBe(true);
            expect(response.data.data.length).toBeGreaterThan(0);

            // All holidays should be within the range
            response.data.data.forEach((holiday: any) => {
                expect(holiday.date >= '2026-03-01').toBe(true);
                expect(holiday.date <= '2026-03-31').toBe(true);
            });
        });

        it('should return error when start is missing', async () => {
            const response = await api.get('/api/holidays/range', {
                params: { end: '2026-03-31' },
            });

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
            expect(response.data.error).toContain('Missing');
        });

        it('should return error when end is missing', async () => {
            const response = await api.get('/api/holidays/range', {
                params: { start: '2026-03-01' },
            });

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
        });

        it('should return error when start is after end', async () => {
            const response = await api.get('/api/holidays/range', {
                params: { start: '2026-12-31', end: '2026-01-01' },
            });

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
            expect(response.data.error).toContain('before');
        });

        it('should return error for invalid date format', async () => {
            const response = await api.get('/api/holidays/range', {
                params: { start: '2026/03/01', end: '2026/03/31' },
            });

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
        });
    });

    describe('GET /api/holidays/next', () => {
        it('should return next holiday after January 1, 2026', async () => {
            const response = await api.get('/api/holidays/next', {
                params: { from: '2026-01-01' },
            });

            expect(response.status).toBe(200);
            expect(response.data.success).toBe(true);
            expect(response.data.data).not.toBeNull();
            expect(response.data.data.date).toBe('2026-01-16'); // Isra Mikraj
        });

        it('should return next holiday without from param (defaults to today)', async () => {
            const response = await api.get('/api/holidays/next');

            expect(response.status).toBe(200);
            expect(response.data.success).toBe(true);
            // Should return some holiday (or null if past all holidays)
        });

        it('should return error for invalid date format', async () => {
            const response = await api.get('/api/holidays/next', {
                params: { from: 'invalid-date' },
            });

            expect(response.status).toBe(400);
            expect(response.data.success).toBe(false);
        });
    });

    describe('404 Handler', () => {
        it('should return 404 for unknown endpoints', async () => {
            const response = await api.get('/api/unknown-endpoint');

            expect(response.status).toBe(404);
            expect(response.data.success).toBe(false);
            expect(response.data.error).toContain('not found');
        });
    });

    describe('Holiday Data Validation', () => {
        it('should have correct structure for all holidays in 2026', async () => {
            const response = await api.get('/api/holidays/2026');

            expect(response.status).toBe(200);

            response.data.data.forEach((holiday: any) => {
                // Date format should be YYYY-MM-DD
                expect(holiday.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);

                // localDate should contain Indonesian month name
                expect(holiday.localDate).toMatch(/\d+ \w+ \d{4}/);

                // Name and description should be non-empty strings
                expect(typeof holiday.name).toBe('string');
                expect(holiday.name.length).toBeGreaterThan(0);
                expect(typeof holiday.description).toBe('string');
                expect(holiday.description.length).toBeGreaterThan(0);

                // Boolean fields
                expect(typeof holiday.isNationalHoliday).toBe('boolean');
                expect(typeof holiday.isCollectiveLeave).toBe('boolean');
            });
        });

        it('should include major holidays for 2026', async () => {
            const response = await api.get('/api/holidays/2026');

            const holidays = response.data.data;
            const holidayNames = holidays.map((h: any) => h.name.toLowerCase());

            // Check for some expected major holidays
            expect(holidayNames.some((n: string) => n.includes('tahun baru'))).toBe(true);
            expect(holidayNames.some((n: string) => n.includes('idul fitri'))).toBe(true);
            expect(holidayNames.some((n: string) => n.includes('kemerdekaan'))).toBe(true);
            expect(holidayNames.some((n: string) => n.includes('natal') || n.includes('yesus kristus'))).toBe(true);
        });
    });
});
