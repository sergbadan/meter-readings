
import { db } from '../database.js';
import { READING_FIELDS } from '../../config/fields.js';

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
        return db.readings.delete(id);
    }
};
