
import { db } from '../database.js';
import { DATASET_FIELDS } from '../../config/fields.js';

export const datasetRepository = {
    async getAll() {
        return db.datasets
            .orderBy(DATASET_FIELDS.NAME)
            .toArray();
    },

    async getById(id) {
        return db.datasets.get(id);
    },

    async getByExternalId(externalId) {
        return db.datasets
            .where(DATASET_FIELDS.EXTERNAL_ID)
            .equals(externalId)
            .first();
    },

    async add(name) {
        const now = new Date().toISOString();

        return db.datasets.add({
            [DATASET_FIELDS.EXTERNAL_ID]: crypto.randomUUID(),
            [DATASET_FIELDS.NAME]: name.trim(),
            [DATASET_FIELDS.CREATED_AT]: now,
            [DATASET_FIELDS.UPDATED_AT]: now
        });
    },

    async update(id, changes) {
        const now = new Date().toISOString();

        return db.datasets.update(id, {
            ...changes,
            [DATASET_FIELDS.UPDATED_AT]: now
        });
    },

    async delete(id) {
        return db.transaction(
            'rw',
            db.datasets,
            db.meters,
            db.readings,
            async () => {
                await db.readings
                    .where('datasetId')
                    .equals(id)
                    .delete();

                await db.meters
                    .where('datasetId')
                    .equals(id)
                    .delete();

                return db.datasets.delete(id);
            }
        );
    }
};
