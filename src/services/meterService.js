
import { meterRepository } from '../db/repositories/meterRepository.js';
import { METER_FIELDS } from '../config/fields.js';

function validateMeter(name, unit) {
    if (!name?.trim()) {
        throw new Error('validation.meterNameRequired');
    }

    if (!unit?.trim()) {
        throw new Error('validation.meterUnitRequired');
    }
}

async function validateMeterInDataset(datasetId, meterId) {
    const meter = await meterRepository.getById(meterId);

    if (!meter || meter[METER_FIELDS.DATASET_ID] !== datasetId) {
        throw new Error('validation.meterNotFound');
    }

    return meter;
}

export const meterService = {
    async getAll(datasetId) {
        return meterRepository.getAll(datasetId);
    },

    async getById(id) {
        return meterRepository.getById(id);
    },

    async add(datasetId, name, unit) {
        validateMeter(name, unit);

        if (!datasetId) {
            throw new Error('validation.datasetNotFound');
        }

        return meterRepository.add(
            datasetId,
            name.trim(),
            unit.trim()
        );
    },

    async update(datasetId, id, name, unit) {
        validateMeter(name, unit);

        await validateMeterInDataset(datasetId, id);

        return meterRepository.update(id, {
            [METER_FIELDS.NAME]: name.trim(),
            [METER_FIELDS.UNIT]: unit.trim()
        });
    },

    async delete(datasetId, id) {
        await validateMeterInDataset(datasetId, id);

        return meterRepository.delete(id);
    }
};
