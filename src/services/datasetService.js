
import { datasetRepository } from '../db/repositories/datasetRepository.js';
import { DATASET_FIELDS } from '../config/fields.js';

const MAX_NAME_LENGTH = 100;

function validateName(name) {
    if (typeof name !== 'string' || !name.trim()) {
        throw new Error('validation.datasetNameRequired');
    }

    const normalizedName = name.trim();

    if (normalizedName.length > MAX_NAME_LENGTH) {
        throw new Error('validation.datasetNameTooLong');
    }

    return normalizedName;
}

export const datasetService = {
    async getAll() {
        return datasetRepository.getAll();
    },

    async add(name) {
        const normalizedName = validateName(name);
        const datasets = await datasetRepository.getAll();

        if (datasets.some(dataset =>
            dataset[DATASET_FIELDS.NAME].toLowerCase() ===
            normalizedName.toLowerCase()
        )) {
            throw new Error('validation.datasetNameExists');
        }

        return datasetRepository.add(normalizedName);
    },

    async update(id, name) {
        const normalizedName = validateName(name);
        const datasets = await datasetRepository.getAll();

        const duplicate = datasets.some(dataset =>
            dataset.id !== id &&
            dataset[DATASET_FIELDS.NAME].toLowerCase() ===
            normalizedName.toLowerCase()
        );

        if (duplicate) {
            throw new Error('validation.datasetNameExists');
        }

        const dataset = await datasetRepository.getById(id);

        if (!dataset) {
            throw new Error('validation.datasetNotFound');
        }

        return datasetRepository.update(id, {
            [DATASET_FIELDS.NAME]: normalizedName
        });
    },

    async delete(id) {
        const datasets = await datasetRepository.getAll();

        if (datasets.length <= 1) {
            throw new Error('validation.lastDataset');
        }

        const dataset = await datasetRepository.getById(id);

        if (!dataset) {
            throw new Error('validation.datasetNotFound');
        }

        return datasetRepository.delete(id);
    }
};
