# Indonesian Calendar Holiday API 🇮🇩

REST API for Indonesian national holidays, scraped from [tanggalan.com](https://www.tanggalan.com/).

## Features

- 📅 Get all holidays for a specific year
- 🗓️ Get holidays for a specific month
- ✅ Check if a date is a holiday
- 📆 Get holidays within a date range
- ⏭️ Get the next upcoming holiday

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Scraping**: Cheerio + Axios

## Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run production server
npm start
```

## API Endpoints

### Base URL
```
http://localhost:3000
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api` | API information |
| GET | `/api/health` | Health check |
| GET | `/api/holidays/:year` | All holidays for a year |
| GET | `/api/holidays/:year/:month` | Holidays for a specific month |
| GET | `/api/holidays/check/:date` | Check if a date is a holiday |
| GET | `/api/holidays/range` | Holidays in a date range |
| GET | `/api/holidays/next` | Next upcoming holiday |

### Examples

#### Get all holidays for 2026
```bash
curl http://localhost:3000/api/holidays/2026
```

#### Get January 2026 holidays
```bash
curl http://localhost:3000/api/holidays/2026/1
```

#### Check if a date is a holiday
```bash
curl http://localhost:3000/api/holidays/check/2026-01-01
```

#### Get holidays in a date range
```bash
curl "http://localhost:3000/api/holidays/range?start=2026-01-01&end=2026-12-31"
```

#### Get next upcoming holiday
```bash
curl "http://localhost:3000/api/holidays/next?from=2026-01-01"
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": [
    {
      "date": "2026-01-01",
      "localDate": "1 Januari 2026",
      "name": "Tahun Baru 2026 Masehi",
      "description": "Tahun Baru 2026 Masehi",
      "isNationalHoliday": true,
      "isCollectiveLeave": false
    }
  ],
  "meta": {
    "year": 2026,
    "count": 21,
    "source": "tanggalan.com",
    "fetchedAt": "2026-01-09T12:00:00Z"
  }
}
```

### Check Date Response
```json
{
  "success": true,
  "data": {
    "isHoliday": true,
    "holiday": {
      "date": "2026-01-01",
      "localDate": "1 Januari 2026",
      "name": "Tahun Baru 2026 Masehi",
      "description": "Tahun Baru 2026 Masehi",
      "isNationalHoliday": true,
      "isCollectiveLeave": false
    }
  }
}
```

### Error Response
```json
{
  "success": false,
  "data": null,
  "error": "Invalid year. Must be between 2000 and 2100."
}
```

## Holiday Types

- **National Holiday** (`isNationalHoliday: true`): Official Indonesian public holidays
- **Collective Leave** (`isCollectiveLeave: true`): Government-designated days off (cuti bersama)

## Data Source

Data is scraped from [tanggalan.com](https://www.tanggalan.com/), which provides Indonesian national holiday calendars.

## License

MIT
