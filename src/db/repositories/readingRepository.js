
import { db } from '../database.js';
import {
    DATASET_FIELDS,
    READING_FIELDS,
    DELETION_FIELDS,
    ENTITY_TYPES
} from '../../config/fields.js';

export const readingRepository = {
    async getAllByMeterId(meterId) {
        return db.readings
            .where(READING_FIELDS.METER_ID)
            .equals(meterId)
            .sortBy(READING_FIELDS.DATE)
            .then(readings => readings.reverse());
    },

    async getById(id) {
        return db.readings.get(id);
    },

    async getByMeterAndDate(meterId, date) {
        return db.readings
            .where('[meterId+date]')
            .equals([meterId, date])
            .first();
    },

   async add(datasetId, meterId, date, value) {
        const now = new Date().toISOString();

        return db.readings.add({
            [READING_FIELDS.DATASET_ID]: datasetId,
            [READING_FIELDS.METER_ID]: meterId,
            [READING_FIELDS.EXTERNAL_ID]: crypto.randomUUID(),
            [READING_FIELDS.DATE]: date,
            [READING_FIELDS.VALUE]: value,
            [READING_FIELDS.CREATED_AT]: now,
            [READING_FIELDS.UPDATED_AT]: now
        });
    },

    async update(id, changes) {
        const now = new Date().toISOString();

        return db.readings.update(id, {
            ...changes,
            [READING_FIELDS.UPDATED_AT]: now
        });
    },

    async delete(id) {
        return db.transaction(
            'rw',
            db.readings,
            db.datasets,
            db.deletions,
            async () => {
                const reading = await db.readings.get(id);

                if (!reading) {
                    return;
                }

                const dataset = await db.datasets.get(
                    reading[READING_FIELDS.DATASET_ID]
                );

                if (!dataset) {
                    throw new Error('Dataset not found for reading deletion');
                }

                await db.deletions.add({
                    [DELETION_FIELDS.EXTERNAL_ID]:
                        reading[READING_FIELDS.EXTERNAL_ID],

                    [DELETION_FIELDS.ENTITY_TYPE]:
                        ENTITY_TYPES.READING,

                    [DELETION_FIELDS.DATASET_EXTERNAL_ID]:
                        dataset[DATASET_FIELDS.EXTERNAL_ID],

                    [DELETION_FIELDS.DELETED_AT]:
                        new Date().toISOString()
                });

                await db.readings.delete(id);
            }
        );
    }
};
