# AraBase - Cloud Database Management System

AraBase is a cloud-based multi-user database management system built with Node.js and TypeScript.

## Features

- User Authentication
- Database Creation and Management
- Table Creation with Custom Columns
- Record Management
- Real-time Updates
- Multi-user Support

## Prerequisites

- Node.js v14 or higher
- PostgreSQL 13 or higher
- Docker and Docker Compose (optional, for containerized database)

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up the database:
   
   Option A - Using Docker:
   ```bash
   docker-compose up -d
   ```
   
   Option B - Manual PostgreSQL setup:
   - Install PostgreSQL
   - Create a database named 'arabase'
   - Update the DATABASE_URL in .env file

4. Run database migrations:
   ```bash
   npm run prisma:migrate
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login user

### Database Management
- POST /api/database - Create a new database
- GET /api/database - List user's databases
- POST /api/database/:databaseId/tables - Create a new table
- GET /api/database/:databaseId/tables - List tables in a database
- POST /api/database/:databaseId/tables/:tableId/records - Insert records
- GET /api/database/:databaseId/tables/:tableId/records - Query records

## Project Structure

```
arabase/
├── src/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.ts
├── prisma/
│   └── schema.prisma
├── .env
├── docker-compose.yml
├── package.json
└── tsconfig.json
```

## Development

To start the development server with hot-reload:
```bash
npm run dev
```

To build the project:
```bash
npm run build
```

To start the production server:
```bash
npm start
```
