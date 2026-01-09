/**
 * Holiday Service
 * Business logic layer for holiday data
 */

import type { Holiday } from '../types/holiday.js';
import { scrapeHolidays } from '../scraper/tanggalan.js';

/**
 * Gets all holidays for a specific year
 */
export async function getHolidaysByYear(year: number): Promise<Holiday[]> {
    return scrapeHolidays(year);
}

/**
 * Gets holidays for a specific month
 */
export async function getHolidaysByMonth(year: number, month: number): Promise<Holiday[]> {
    const allHolidays = await getHolidaysByYear(year);

    const monthStr = month.toString().padStart(2, '0');
    const prefix = `${year}-${monthStr}`;

    return allHolidays.filter(h => h.date.startsWith(prefix));
}

/**
 * Checks if a specific date is a holiday
 */
export async function checkHoliday(dateStr: string): Promise<Holiday | null> {
    // Parse the date to get the year
    const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
        throw new Error('Invalid date format. Use YYYY-MM-DD');
    }

    const year = parseInt(match[1], 10);
    const holidays = await getHolidaysByYear(year);

    return holidays.find(h => h.date === dateStr) || null;
}

/**
 * Gets holidays within a date range
 */
export async function getHolidaysInRange(
    startDate: string,
    endDate: string
): Promise<Holiday[]> {
    // Parse start and end years
    const startYear = parseInt(startDate.substring(0, 4), 10);
    const endYear = parseInt(endDate.substring(0, 4), 10);

    if (isNaN(startYear) || isNaN(endYear)) {
        throw new Error('Invalid date format. Use YYYY-MM-DD');
    }

    const allHolidays: Holiday[] = [];

    // Fetch holidays for all years in range
    for (let year = startYear; year <= endYear; year++) {
        const yearHolidays = await getHolidaysByYear(year);
        allHolidays.push(...yearHolidays);
    }

    // Filter by date range
    return allHolidays.filter(h => h.date >= startDate && h.date <= endDate);
}

/**
 * Gets the next upcoming holiday
 */
export async function getNextHoliday(fromDate: string): Promise<Holiday | null> {
    const year = parseInt(fromDate.substring(0, 4), 10);

    // Check current year and next year
    const holidays = await getHolidaysByYear(year);
    let nextYearHolidays: Holiday[] = [];

    try {
        nextYearHolidays = await getHolidaysByYear(year + 1);
    } catch {
        // Next year might not be available
    }

    const allHolidays = [...holidays, ...nextYearHolidays];

    return allHolidays.find(h => h.date > fromDate) || null;
}
