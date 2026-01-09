/**
 * Tanggalan.com Web Scraper
 * Extracts Indonesian national holidays from the calendar website
 */

import axios from 'axios';
import * as cheerio from 'cheerio';
import type { Holiday, RawHoliday } from '../types/holiday.js';
import { INDONESIAN_MONTHS, MONTH_NAMES } from '../types/holiday.js';

const BASE_URL = 'https://www.tanggalan.com';

/**
 * Fetches and parses holidays for a specific year
 */
export async function scrapeHolidays(year: number): Promise<Holiday[]> {
    try {
        const url = `${BASE_URL}/${year}`;
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; IndonesianCalendarAPI/1.0)',
                'Accept': 'text/html,application/xhtml+xml',
                'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
            },
            timeout: 10000,
        });

        const $ = cheerio.load(response.data);
        const rawHolidays: RawHoliday[] = [];

        // Each month is contained in article > ul
        $('article > ul').each((_, monthElement) => {
            const $month = $(monthElement);

            // Get month name from first li > a
            const monthLink = $month.find('li:first-child > a').first();
            const monthText = monthLink.text().toLowerCase();

            // Extract month name (before the year number)
            let monthName = '';
            for (const name of Object.keys(INDONESIAN_MONTHS)) {
                if (monthText.includes(name)) {
                    monthName = name;
                    break;
                }
            }

            if (!monthName) return;

            const monthNum = INDONESIAN_MONTHS[monthName];

            // Holiday data is in the 4th li, inside a table
            const holidayTable = $month.find('li:nth-child(4) table');

            holidayTable.find('tr').each((_, row) => {
                const $row = $(row);
                const cells = $row.find('td');

                if (cells.length >= 2) {
                    const dateStr = $(cells[0]).text().trim();
                    const description = $(cells[1]).text().trim();

                    if (dateStr && description) {
                        rawHolidays.push({
                            dateStr,
                            description,
                            month: monthNum,
                            year,
                        });
                    }
                }
            });
        });

        // Process raw holidays into structured format
        return processRawHolidays(rawHolidays);
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(`Failed to fetch holidays: ${error.message}`);
        }
        throw error;
    }
}

/**
 * Processes raw holiday data into structured Holiday objects
 * Handles date ranges like "21-22" by creating separate entries
 */
function processRawHolidays(rawHolidays: RawHoliday[]): Holiday[] {
    const holidays: Holiday[] = [];

    for (const raw of rawHolidays) {
        const { dateStr, description, month, year } = raw;

        // Check if it's a date range (e.g., "21-22")
        const rangeMatch = dateStr.match(/^(\d+)-(\d+)$/);

        if (rangeMatch) {
            // Date range - create entry for each day
            const startDay = parseInt(rangeMatch[1], 10);
            const endDay = parseInt(rangeMatch[2], 10);

            for (let day = startDay; day <= endDay; day++) {
                holidays.push(createHoliday(day, month, year, description));
            }
        } else {
            // Single date
            const day = parseInt(dateStr, 10);
            if (!isNaN(day)) {
                holidays.push(createHoliday(day, month, year, description));
            }
        }
    }

    // Sort by date
    holidays.sort((a, b) => a.date.localeCompare(b.date));

    return holidays;
}

/**
 * Creates a Holiday object from date components
 */
function createHoliday(
    day: number,
    month: number,
    year: number,
    description: string
): Holiday {
    const date = formatISODate(year, month, day);
    const localDate = `${day} ${MONTH_NAMES[month]} ${year}`;

    // Determine holiday type based on description
    const isCollectiveLeave = description.toLowerCase().includes('cuti bersama');
    const isNationalHoliday = !isCollectiveLeave;

    return {
        date,
        localDate,
        name: description,
        description,
        isNationalHoliday,
        isCollectiveLeave,
    };
}

/**
 * Formats date components into ISO date string (YYYY-MM-DD)
 */
function formatISODate(year: number, month: number, day: number): string {
    const monthStr = month.toString().padStart(2, '0');
    const dayStr = day.toString().padStart(2, '0');
    return `${year}-${monthStr}-${dayStr}`;
}

/**
 * Fetches holidays for multiple years
 */
export async function scrapeMultipleYears(years: number[]): Promise<Map<number, Holiday[]>> {
    const results = new Map<number, Holiday[]>();

    for (const year of years) {
        try {
            const holidays = await scrapeHolidays(year);
            results.set(year, holidays);
            // Add delay between requests to be polite
            await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
            console.error(`Failed to scrape year ${year}:`, error);
        }
    }

    return results;
}
