
import { t } from '../i18n/index.js';

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

export function renderReadingManager(readings, selectedMeter) {
    if (!selectedMeter) {
        return '';
    }

    return `
        <section class="reading-manager">

            <div class="section-header">
                <h2>${t('readings.title')}</h2>

                <button
                    type="button"
                    class="primary-button"
                    data-action="add-reading"
                >
                    + ${t('readings.add')}
                </button>
            </div>

            <form id="reading-form" class="reading-form" hidden>
                <input type="hidden" id="reading-id">

                <div class="form-group">
                    <label for="reading-date">
                        ${t('readings.date')}
                    </label>

                    <input
                        type="date"
                        id="reading-date"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="reading-value">
                        ${t('readings.value')} (${escapeHtml(selectedMeter.unit)})
                    </label>

                    <input
                        type="number"
                        id="reading-value"
                        min="0"
                        step="any"
                        required
                    >
                </div>

                <div class="form-actions">
                    <button
                        type="submit"
                        class="primary-button"
                    >
                        ${t('readings.save')}
                    </button>

                    <button
                        type="button"
                        class="secondary-button"
                        data-action="cancel-reading"
                    >
                        ${t('readings.cancel')}
                    </button>
                </div>
            </form>

            <div class="reading-list">
                ${readings.length === 0
                    ? `<p class="empty-message">${t('readings.empty')}</p>`
                    : `
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>${t('readings.date')}</th>
                                    <th>
                                        ${t('readings.value')}
                                        (${escapeHtml(selectedMeter.unit)})
                                    </th>
                                    <th>${t('readings.actions')}</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${readings.map(reading => `
                                    <tr>
                                        <td>${escapeHtml(reading.date)}</td>
                                        <td>${escapeHtml(reading.value)}</td>
                                        <td>
                                            <div class="reading-actions">
                                                <button
                                                    type="button"
                                                    class="secondary-button icon-action-button"
                                                    data-action="edit-reading"
                                                    data-id="${reading.id}"
                                                    title="${t('readings.edit')}"
                                                    aria-label="${t('readings.edit')}"
                                                >
                                                    ✏️
                                                </button>

                                                <button
                                                    type="button"
                                                    class="danger-button icon-action-button"
                                                    data-action="delete-reading"
                                                    data-id="${reading.id}"
                                                    title="${t('readings.delete')}"
                                                    aria-label="${t('readings.delete')}"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    `
                }
            </div>

        </section>
    `;
}
