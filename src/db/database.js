
import Dexie from 'dexie';

export const db = new Dexie('MeterReadingsDatabase');

function createExternalId() {
    if (typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, byte =>
        byte.toString(16).padStart(2, '0')
    );

    return [
        hex.slice(0, 4).join(''),
        hex.slice(4, 6).join(''),
        hex.slice(6, 8).join(''),
        hex.slice(8, 10).join(''),
        hex.slice(10, 16).join('')
    ].join('-');
}

// Version 1: Initial database schema
db.version(1).stores({
    readings: '++id, date, meterId'
});

// Version 2: Add meters and compound reading index
db.version(2).stores({
    meters: '++id, name',

    readings: '++id, date, meterId, [meterId+date]'
});

// Version 3: Add support for multiple datasets
db.version(3)
    .stores({
        datasets: '++id, &externalId, name',

        meters: '++id, name, datasetId, &externalId, [datasetId+name]',

        readings: '++id, date, meterId, datasetId, [meterId+date], [datasetId+date]'
    })
    .upgrade(async tx => {
        const now = new Date().toISOString();

        // Create the initial dataset for existing data.
        // Its name will be displayed using an i18n fallback
        // until the user assigns a name.
        const datasetId = await tx.table('datasets').add({
            externalId: createExternalId(),
            name: '',
            createdAt: now,
            updatedAt: now
        });

        // Preserve existing meter IDs and assign new identifiers.
        await tx.table('meters')
            .toCollection()
            .modify(meter => {
                meter.datasetId = datasetId;
                meter.externalId = createExternalId();
            });

        // Preserve existing reading IDs and values.
        await tx.table('readings')
            .toCollection()
            .modify(reading => {
                reading.datasetId = datasetId;
            });
    });

// Version 4: Add external IDs to readings
db.version(4)
    .stores({
        readings: '++id, date, meterId, datasetId, &externalId, [meterId+date], [datasetId+date]'
    })
    .upgrade(async tx => {
        await tx.table('readings')
            .toCollection()
            .modify(reading => {
                if (!reading.externalId) {
                    reading.externalId = createExternalId();
                }
            });
    });

// Version 5: Add deletion tracking (tombstones)
db.version(5).stores({
    deletions: '++id, externalId, entityType, datasetExternalId, deletedAt, [entityType+externalId], [datasetExternalId+deletedAt]'
});