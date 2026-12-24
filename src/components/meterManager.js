
import { t } from '../i18n/index.js';

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

export function renderMeterManager(meters, selectedMeterId) {
    const selectedMeter = meters.find(
        meter => meter.id === selectedMeterId
    );

    return `
        <section class="meter-manager">

            <div class="section-header">
                <h2>${t('meters.title')}</h2>

                <button
                    type="button"
                    class="primary-button"
                    data-action="add-meter"
                >
                    + ${t('meters.add')}
                </button>
            </div>

            <form id="meter-form" class="meter-form" hidden>
                <input type="hidden" id="meter-id">

                <div class="form-group">
                    <label for="meter-name">
                        ${t('meters.name')}
                    </label>

                    <input
                        type="text"
                        id="meter-name"
                        required
                        maxlength="100"
                    >
                </div>

                <div class="form-group">
                    <label for="meter-unit">
                        ${t('meters.unit')}
                    </label>

                    <input
                        type="text"
                        id="meter-unit"
                        required
                        maxlength="20"
                    >
                </div>

                <div class="form-actions">
                    <button
                        type="submit"
                        class="primary-button"
                    >
                        ${t('meters.save')}
                    </button>

                    <button
                        type="button"
                        class="secondary-button"
                        data-action="cancel-meter"
                    >
                        ${t('meters.cancel')}
                    </button>
                </div>
            </form>

            <div class="meter-list">
                ${meters.length === 0
                    ? `<p class="empty-message">${t('meters.empty')}</p>`
                    : meters.map(meter => `
                        <div class="meter-item ${
                            meter.id === selectedMeterId ? 'selected' : ''
                        }">

                            <button
                                type="button"
                                class="meter-select"
                                data-action="select-meter"
                                data-id="${meter.id}"
                            >
                                <strong>${escapeHtml(meter.name)}</strong>
                                <span>${escapeHtml(meter.unit)}</span>
                            </button>

                            <div class="meter-actions">
                                <button
                                    type="button"
                                    class="secondary-button icon-action-button"
                                    data-action="edit-meter"
                                    data-id="${meter.id}"
                                    title="${t('meters.edit')}"
                                    aria-label="${t('meters.edit')}"
                                >
                                    ✏️
                                </button>

                               <button
                                type="button"
                                class="danger-button icon-action-button"
                                data-action="delete-meter"
                                data-id="${meter.id}"
                                title="${t('meters.delete')}"
                                aria-label="${t('meters.delete')}"
                            >
                                🗑️
                            </button>
                            </div>
                        </div>
                    `).join('')
                }
            </div>

            ${selectedMeter ? `
                <div class="selected-meter">
                    <h3>${t('meters.selected')}</h3>
                    <p>
                        <strong>${escapeHtml(selectedMeter.name)}</strong>
                        (${escapeHtml(selectedMeter.unit)})
                    </p>
                </div>
            ` : ''}

        </section>
    `;
}
