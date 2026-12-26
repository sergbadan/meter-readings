import { db } from '../database.js';
import {
    DATASET_FIELDS,
    METER_FIELDS,
    READING_FIELDS,
    DELETION_FIELDS,
    ENTITY_TYPES
} from '../../config/fields.js';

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
            db.deletions,
            async () => {
                const dataset = await db.datasets.get(id);

                if (!dataset) {
                    return;
                }

                const datasetExternalId =
                    dataset[DATASET_FIELDS.EXTERNAL_ID];

                const meters = await db.meters
                    .where(METER_FIELDS.DATASET_ID)
                    .equals(id)
                    .toArray();

                const readings = await db.readings
                    .where(READING_FIELDS.DATASET_ID)
                    .equals(id)
                    .toArray();

                const deletedAt = new Date().toISOString();

                const tombstones = [
                    {
                        [DELETION_FIELDS.EXTERNAL_ID]: datasetExternalId,
                        [DELETION_FIELDS.ENTITY_TYPE]: ENTITY_TYPES.DATASET,
                        [DELETION_FIELDS.DATASET_EXTERNAL_ID]: datasetExternalId,
                        [DELETION_FIELDS.DELETED_AT]: deletedAt
                    },

                    ...meters.map(meter => ({
                        [DELETION_FIELDS.EXTERNAL_ID]:
                            meter[METER_FIELDS.EXTERNAL_ID],

                        [DELETION_FIELDS.ENTITY_TYPE]: ENTITY_TYPES.METER,

                        [DELETION_FIELDS.DATASET_EXTERNAL_ID]: datasetExternalId,

                        [DELETION_FIELDS.DELETED_AT]: deletedAt
                    })),

                    ...readings.map(reading => ({
                        [DELETION_FIELDS.EXTERNAL_ID]:
                            reading[READING_FIELDS.EXTERNAL_ID],

                        [DELETION_FIELDS.ENTITY_TYPE]: ENTITY_TYPES.READING,

                        [DELETION_FIELDS.DATASET_EXTERNAL_ID]: datasetExternalId,

                        [DELETION_FIELDS.DELETED_AT]: deletedAt
                    }))
                ];

                await db.deletions.bulkAdd(tombstones);

                await db.readings.bulkDelete(
                    readings.map(reading => reading[READING_FIELDS.ID])
                );

                await db.meters.bulkDelete(
                    meters.map(meter => meter[METER_FIELDS.ID])
                );

                await db.datasets.delete(id);
            }
        );
    }
};
