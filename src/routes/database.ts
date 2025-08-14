import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

// Create a new database
router.post('/', auth, async (req: any, res) => {
  try {
    const { name } = req.body;
    const database = await prisma.database.create({
      data: {
        name,
        ownerId: req.user.id
      }
    });
    res.status(201).json(database);
  } catch (error) {
    res.status(400).json({ error: 'Unable to create database' });
  }
});

// Get user's databases
router.get('/', auth, async (req: any, res) => {
  try {
    const databases = await prisma.database.findMany({
      where: {
        ownerId: req.user.id
      }
    });
    res.json(databases);
  } catch (error) {
    res.status(400).json({ error: 'Unable to fetch databases' });
  }
});

// Create a new table in a database
router.post('/:databaseId/tables', auth, async (req: any, res) => {
  try {
    const { name, columns } = req.body;
    const { databaseId } = req.params;

    const database = await prisma.database.findFirst({
      where: {
        id: databaseId,
        ownerId: req.user.id
      }
    });

    if (!database) {
      return res.status(404).json({ error: 'Database not found' });
    }

    const table = await prisma.table.create({
      data: {
        name,
        databaseId,
        columns: {
          create: columns.map((col: { name: string; type: string }) => ({
            name: col.name,
            type: col.type
          }))
        }
      },
      include: {
        columns: true
      }
    });

    res.status(201).json(table);
  } catch (error) {
    res.status(400).json({ error: 'Unable to create table' });
  }
});

// Get tables in a database
router.get('/:databaseId/tables', auth, async (req: any, res) => {
  try {
    const { databaseId } = req.params;

    const database = await prisma.database.findFirst({
      where: {
        id: databaseId,
        ownerId: req.user.id
      }
    });

    if (!database) {
      return res.status(404).json({ error: 'Database not found' });
    }

    const tables = await prisma.table.findMany({
      where: {
        databaseId
      },
      include: {
        columns: true
      }
    });

    res.json(tables);
  } catch (error) {
    res.status(400).json({ error: 'Unable to fetch tables' });
  }
});

// Insert a record
router.post('/:databaseId/tables/:tableId/records', auth, async (req: any, res) => {
  try {
    const { databaseId, tableId } = req.params;
    const { values } = req.body;

    const database = await prisma.database.findFirst({
      where: {
        id: databaseId,
        ownerId: req.user.id
      }
    });

    if (!database) {
      return res.status(404).json({ error: 'Database not found' });
    }

    const records = await Promise.all(
      Object.entries(values).map(([columnId, value]) =>
        prisma.record.create({
          data: {
            value: String(value),
            columnId,
            tableId
          }
        })
      )
    );

    res.status(201).json(records);
  } catch (error) {
    res.status(400).json({ error: 'Unable to insert record' });
  }
});

// Query records
router.get('/:databaseId/tables/:tableId/records', auth, async (req: any, res) => {
  try {
    const { databaseId, tableId } = req.params;

    const database = await prisma.database.findFirst({
      where: {
        id: databaseId,
        ownerId: req.user.id
      }
    });

    if (!database) {
      return res.status(404).json({ error: 'Database not found' });
    }

    const records = await prisma.record.findMany({
      where: {
        tableId
      },
      include: {
        column: true
      }
    });

    // Group records by columns
    const groupedRecords = records.reduce((acc: { [key: string]: string[] }, record: { column: { name: string }, value: string }) => {
      const columnName = record.column.name;
      if (!acc[columnName]) {
        acc[columnName] = [];
      }
      acc[columnName].push(record.value);
      return acc;
    }, {} as { [key: string]: string[] });

    res.json(groupedRecords);
  } catch (error) {
    res.status(400).json({ error: 'Unable to fetch records' });
  }
});

export default router;
