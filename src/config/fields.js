
export const METER_FIELDS = Object.freeze({
    ID: 'id',
    NAME: 'name',
    UNIT: 'unit',
    CREATED_AT: 'createdAt',
    UPDATED_AT: 'updatedAt'
});

export const READING_FIELDS = Object.freeze({
    ID: 'id',
    METER_ID: 'meterId',
    DATE: 'date',
    VALUE: 'value',
    CREATED_AT: 'createdAt',
    UPDATED_AT: 'updatedAt'
});
