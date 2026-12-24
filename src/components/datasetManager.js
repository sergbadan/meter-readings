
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

            ${selectedDataset ? `
                <div class="active-dataset-card">

                    <div class="active-dataset-header">
                        <span class="dataset-status">
                            ${t('datasets.active')}
                        </span>
                    </div>

                    <h3 class="active-dataset-name">
                        ${escapeHtml(
                            selectedDataset.name || t('datasets.unnamed')
                        )}
                    </h3>

                    <div class="dataset-storage">
                        ${t('datasets.localStorage')}
                    </div>

                    <div class="dataset-actions">
                        <button
                            type="button"
                            class="secondary-button dataset-icon-button icon-action-button"
                            data-action="edit-dataset"
                            data-id="${selectedDataset.id}"
                            title="${t('datasets.rename')}"
                            aria-label="${t('datasets.rename')}"
                        >
                            ✏️
                        </button>

                        <button
                            type="button"
                            class="danger-button dataset-icon-button icon-action-button"
                            data-action="delete-dataset"
                            data-id="${selectedDataset.id}"
                            title="${t('datasets.delete')}"
                            aria-label="${t('datasets.delete')}"
                        >
                            🗑️
                        </button>
                    </div>

                </div>
            ` : `
                <p class="empty-message">
                    ${t('datasets.noDatasets')}
                </p>
            `}

            ${datasets.length > 0 ? `
                <div class="dataset-selector-group">

                    <label for="dataset-select">
                        ${t('datasets.select')}
                    </label>

                    <select id="dataset-select">
                        ${datasets.map(dataset => `
                            <option
                                value="${dataset.id}"
                                ${dataset.id === selectedDatasetId
                                    ? 'selected'
                                    : ''}
                            >
                                ${escapeHtml(
                                    dataset.name || t('datasets.unnamed')
                                )}
                            </option>
                        `).join('')}
                    </select>

                </div>
            ` : ''}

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

        </section>
    `;
}
