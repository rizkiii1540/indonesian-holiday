/**
 * Holiday type definitions for Indonesian Calendar API
 */

/**
 * Represents a single holiday entry
 */
export interface Holiday {
    /** ISO date string: YYYY-MM-DD */
    date: string;
    /** Indonesian localized date: DD Month YYYY */
    localDate: string;
    /** Holiday name */
    name: string;
    /** Full description of the holiday */
    description: string;
    /** Whether this is an official national holiday (libur nasional) */
    isNationalHoliday: boolean;
    /** Whether this is a collective leave day (cuti bersama) */
    isCollectiveLeave: boolean;
}

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    error?: string;
    meta?: ResponseMeta;
}

/**
 * Response metadata
 */
export interface ResponseMeta {
    year?: number;
    month?: number;
    count: number;
    source: string;
    fetchedAt: string;
}

/**
 * Raw scraped holiday data before processing
 */
export interface RawHoliday {
    dateStr: string;
    description: string;
    month: number;
    year: number;
}

/**
 * Month mapping for Indonesian months
 */
export const INDONESIAN_MONTHS: Record<string, number> = {
    januari: 1,
    februari: 2,
    maret: 3,
    april: 4,
    mei: 5,
    juni: 6,
    juli: 7,
    agustus: 8,
    september: 9,
    oktober: 10,
    november: 11,
    desember: 12,
};

/**
 * Month names in Indonesian
 */
export const MONTH_NAMES: Record<number, string> = {
    1: 'Januari',
    2: 'Februari',
    3: 'Maret',
    4: 'April',
    5: 'Mei',
    6: 'Juni',
    7: 'Juli',
    8: 'Agustus',
    9: 'September',
    10: 'Oktober',
    11: 'November',
    12: 'Desember',
};
