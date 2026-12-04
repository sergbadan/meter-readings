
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

export const meterService = {
    async getAll() {
        return meterRepository.getAll();
    },

    async getById(id) {
        return meterRepository.getById(id);
    },

    async add(name, unit) {
        validateMeter(name, unit);

        return meterRepository.add(
            name.trim(),
            unit.trim()
        );
    },

    async update(id, name, unit) {
        validateMeter(name, unit);

        const meter = await meterRepository.getById(id);

        if (!meter) {
            throw new Error('validation.meterNotFound');
        }

        return meterRepository.update(id, {
            [METER_FIELDS.NAME]: name.trim(),
            [METER_FIELDS.UNIT]: unit.trim()
        });
    },

    async delete(id) {
        const meter = await meterRepository.getById(id);

        if (!meter) {
            throw new Error('validation.meterNotFound');
        }

        return meterRepository.delete(id);
    }
};
