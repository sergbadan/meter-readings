
import { t } from '../i18n/index.js';

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

export function renderDatasetManager(datasets, selectedDatasetId) {
    const selectedDataset = datasets.find(
        dataset => dataset.id === selectedDatasetId
    );

    return `
        <section class="dataset-manager">

            <div class="section-header">
                <h2>${t('datasets.title')}</h2>

                <button
                    type="button"
                    class="primary-button"
                    data-action="add-dataset"
                >
                    + ${t('datasets.add')}
                </button>
            </div>

            <div class="form-group">
                <label for="dataset-select">
                    ${t('datasets.select')}
                </label>

                <select id="dataset-select">
                    ${datasets.map(dataset => `
                        <option
                            value="${dataset.id}"
                            ${dataset.id === selectedDatasetId ? 'selected' : ''}
                        >
                            ${escapeHtml(dataset.name || t('datasets.unnamed'))}
                        </option>
                    `).join('')}
                </select>
            </div>

            <form id="dataset-form" class="dataset-form" hidden>
                <input type="hidden" id="dataset-id">

                <div class="form-group">
                    <label for="dataset-name">
                        ${t('datasets.name')}
                    </label>

                    <input
                        type="text"
                        id="dataset-name"
                        required
                        maxlength="100"
                    >
                </div>

                <div class="form-actions">
                    <button
                        type="submit"
                        class="primary-button"
                    >
                        ${t('datasets.save')}
                    </button>

                    <button
                        type="button"
                        class="secondary-button"
                        data-action="cancel-dataset"
                    >
                        ${t('datasets.cancel')}
                    </button>
                </div>
            </form>

            ${selectedDataset ? `
                <div class="dataset-actions">
                    <button
                        type="button"
                        class="secondary-button"
                        data-action="edit-dataset"
                        data-id="${selectedDataset.id}"
                    >
                        ${t('datasets.rename')}
                    </button>

                    <button
                        type="button"
                        class="danger-button"
                        data-action="delete-dataset"
                        data-id="${selectedDataset.id}"
                    >
                        ${t('datasets.delete')}
                    </button>
                </div>
            ` : ''}

        </section>
    `;
}
