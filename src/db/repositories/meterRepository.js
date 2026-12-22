
import { db } from '../database.js';
import {
    METER_FIELDS,
    READING_FIELDS
} from '../../config/fields.js';

export const meterRepository = {
    async getAll(datasetId) {
        return db.meters
            .where(METER_FIELDS.DATASET_ID)
            .equals(datasetId)
            .sortBy(METER_FIELDS.NAME);
    },

    async getById(id) {
        return db.meters.get(id);
    },

    async add(datasetId, name, unit) {
        const now = new Date().toISOString();

        return db.meters.add({
            [METER_FIELDS.DATASET_ID]: datasetId,
            [METER_FIELDS.EXTERNAL_ID]: crypto.randomUUID(),
            [METER_FIELDS.NAME]: name,
            [METER_FIELDS.UNIT]: unit,
            [METER_FIELDS.CREATED_AT]: now,
            [METER_FIELDS.UPDATED_AT]: now
        });
    },

    async update(id, changes) {
        const now = new Date().toISOString();

        return db.meters.update(id, {
            ...changes,
            [METER_FIELDS.UPDATED_AT]: now
        });
    },

    async delete(id) {
        return db.transaction(
            'rw',
            db.meters,
            db.readings,
            async () => {
                await db.readings
                    .where(READING_FIELDS.METER_ID)
                    .equals(id)
                    .delete();

                return db.meters.delete(id);
            }
        );
    }
};
