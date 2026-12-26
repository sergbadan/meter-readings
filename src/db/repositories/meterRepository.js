
import { db } from '../database.js';
import {
    METER_FIELDS,
    READING_FIELDS,
    DATASET_FIELDS,
    DELETION_FIELDS,
    ENTITY_TYPES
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
            db.datasets,
            db.deletions,
            async () => {
                const meter = await db.meters.get(id);

                if (!meter) {
                    return;
                }

                const dataset = await db.datasets.get(
                    meter[METER_FIELDS.DATASET_ID]
                );

                if (!dataset) {
                    throw new Error('Dataset not found for meter deletion');
                }

                const readings = await db.readings
                    .where(READING_FIELDS.METER_ID)
                    .equals(id)
                    .toArray();

                const deletedAt = new Date().toISOString();

                const tombstones = [
                    {
                        [DELETION_FIELDS.EXTERNAL_ID]:
                            meter[METER_FIELDS.EXTERNAL_ID],

                        [DELETION_FIELDS.ENTITY_TYPE]:
                            ENTITY_TYPES.METER,

                        [DELETION_FIELDS.DATASET_EXTERNAL_ID]:
                            dataset[DATASET_FIELDS.EXTERNAL_ID],

                        [DELETION_FIELDS.DELETED_AT]: deletedAt
                    },

                    ...readings.map(reading => ({
                        [DELETION_FIELDS.EXTERNAL_ID]:
                            reading[READING_FIELDS.EXTERNAL_ID],

                        [DELETION_FIELDS.ENTITY_TYPE]:
                            ENTITY_TYPES.READING,

                        [DELETION_FIELDS.DATASET_EXTERNAL_ID]:
                            dataset[DATASET_FIELDS.EXTERNAL_ID],

                        [DELETION_FIELDS.DELETED_AT]: deletedAt
                    }))
                ];

                await db.deletions.bulkAdd(tombstones);

                await db.readings.bulkDelete(
                    readings.map(reading => reading[READING_FIELDS.ID])
                );

                await db.meters.delete(id);
            }
        );
    }
};
