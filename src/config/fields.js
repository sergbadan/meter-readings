
export const DATASET_FIELDS = Object.freeze({
    ID: 'id',
    EXTERNAL_ID: 'externalId',
    NAME: 'name',
    CREATED_AT: 'createdAt',
    UPDATED_AT: 'updatedAt'
});

export const METER_FIELDS = Object.freeze({
    ID: 'id',
    DATASET_ID: 'datasetId',
    EXTERNAL_ID: 'externalId',
    NAME: 'name',
    UNIT: 'unit',
    CREATED_AT: 'createdAt',
    UPDATED_AT: 'updatedAt'
});

export const READING_FIELDS = Object.freeze({
    ID: 'id',
    DATASET_ID: 'datasetId',
    METER_ID: 'meterId',
    DATE: 'date',
    VALUE: 'value',
    CREATED_AT: 'createdAt',
    UPDATED_AT: 'updatedAt'
});
