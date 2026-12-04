
import Dexie from 'dexie';

export const db = new Dexie('MeterReadingsDatabase');

// Version 1: Initial database schema
db.version(1).stores({
    readings: '++id, date, meterId'
});

// Version 2: Add meters and compound reading index
db.version(2).stores({
    meters: '++id, name',

    readings: '++id, date, meterId, [meterId+date]'
});
