
import { readingRepository } from '../db/repositories/readingRepository.js';
import { meterRepository } from '../db/repositories/meterRepository.js';

import {
    METER_FIELDS,
    READING_FIELDS
} from '../config/fields.js';

function validateReading(date, value) {
    if (!date) {
        throw new Error('validation.readingDateRequired');
    }

    if (/^\d{2}\.\d{2}\.\d{4}$/.test(date)) {
        const [day, month, year] = date.split('.');
        date = `${year}-${month}-${day}`;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new Error('validation.readingDateInvalid');
    }

    const [year, month, day] = date.split('-').map(Number);
    const parsedDate = new Date(year, month - 1, day);

    if (
        parsedDate.getFullYear() !== year ||
        parsedDate.getMonth() !== month - 1 ||
        parsedDate.getDate() !== day
    ) {
        throw new Error('validation.readingDateInvalid');
    }

    if (value === '' || value === null || value === undefined) {
        throw new Error('validation.readingValueRequired');
    }

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue) || numericValue < 0) {
        throw new Error('validation.readingValueInvalid');
    }

    return {
        date,
        value: numericValue
    };
}

async function validateMeter(datasetId, meterId) {
    const meter = await meterRepository.getById(meterId);

    if (
        !meter ||
        meter[METER_FIELDS.DATASET_ID] !== datasetId
    ) {
        throw new Error('validation.meterNotFound');
    }
}

async function validateUniqueDate(meterId, date, excludedReadingId = null) {
    const existingReading = await readingRepository.getByMeterAndDate(
        meterId,
        date
    );

    if (
        existingReading &&
        existingReading.id !== excludedReadingId
    ) {
        throw new Error('validation.readingDateExists');
    }
}

async function validateReadingInDataset(datasetId, id) {
    const reading = await readingRepository.getById(id);

    if (
        !reading ||
        reading[READING_FIELDS.DATASET_ID] !== datasetId
    ) {
        throw new Error('validation.readingNotFound');
    }

    return reading;
}

export const readingService = {
    async getAllByMeterId(datasetId, meterId) {
        await validateMeter(datasetId, meterId);

        return readingRepository.getAllByMeterId(meterId);
    },

    async getById(id) {
        return readingRepository.getById(id);
    },

    async add(datasetId, meterId, date, value) {
        await validateMeter(datasetId, meterId);

        const validated = validateReading(date, value);

        await validateUniqueDate(meterId, validated.date);

        return readingRepository.add(
            datasetId,
            meterId,
            validated.date,
            validated.value
        );
    },

    async update(datasetId, id, date, value) {
        const reading = await validateReadingInDataset(datasetId, id);

        const validated = validateReading(date, value);

        await validateUniqueDate(
            reading[READING_FIELDS.METER_ID],
            validated.date,
            id
        );

        return readingRepository.update(id, {
            [READING_FIELDS.DATE]: validated.date,
            [READING_FIELDS.VALUE]: validated.value
        });
    },

    async delete(datasetId, id) {
        await validateReadingInDataset(datasetId, id);

        return readingRepository.delete(id);
    }
};
