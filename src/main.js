
import './styles/main.css';

import {
    t,
    changeLanguage,
    supportedLanguages
} from './i18n/index.js';

import { db } from './db/database.js';
import { meterService } from './services/meterService.js';
import { renderMeterManager } from './components/meterManager.js';

const app = document.querySelector('#app');

let activeTab = 'measurements';
let selectedMeterId = null;
let currentMeters = [];

function getCurrentLanguage() {
    const language = localStorage.getItem('meter-readings-language');

    if (supportedLanguages.includes(language)) {
        return language;
    }

    const browserLanguage = navigator.language
        .split('-')[0]
        .toLowerCase();

    return supportedLanguages.includes(browserLanguage)
        ? browserLanguage
        : 'en';
}

function showError(error) {
    console.error(error);
    alert(t(error.message || 'common.error'));
}

async function renderApp() {
    currentMeters = await meterService.getAll();

    if (!currentMeters.some(meter => meter.id === selectedMeterId)) {
        selectedMeterId = currentMeters[0]?.id ?? null;
    }

    const language = getCurrentLanguage();

    document.documentElement.lang = language;
    document.title = t('app.title');

    app.innerHTML = `
        <header class="app-header">
            <h1>${t('app.title')}</h1>
            <p>${t('app.subtitle')}</p>

            <div class="language-selector">
                <label for="language-select">
                    ${t('language.label')}
                </label>

                <select id="language-select">
                    ${supportedLanguages.map(code => `
                        <option
                            value="${code}"
                            ${code === language ? 'selected' : ''}
                        >
                            ${t(`language.${code}`)}
                        </option>
                    `).join('')}
                </select>
            </div>
        </header>

        <nav class="tabs">
            ${['measurements', 'charts', 'data'].map(tab => `
                <button
                    class="tab-button ${activeTab === tab ? 'active' : ''}"
                    data-tab="${tab}"
                >
                    ${t(`navigation.${tab}`)}
                </button>
            `).join('')}
        </nav>

        <main class="tab-content">
            ${activeTab === 'measurements'
                ? renderMeterManager(currentMeters, selectedMeterId)
                : `<section class="tab-panel">
                    ${t(`navigation.${activeTab}`)}
                </section>`
            }
        </main>
    `;
}

// Navigation and meter actions
app.addEventListener('click', async event => {
    const tabButton = event.target.closest('[data-tab]');

    if (tabButton) {
        activeTab = tabButton.dataset.tab;
        await renderApp();
        return;
    }

    const actionButton = event.target.closest('[data-action]');

    if (!actionButton) {
        return;
    }

    const action = actionButton.dataset.action;
    const id = Number(actionButton.dataset.id);

    try {
        if (action === 'add-meter') {
            const form = document.querySelector('#meter-form');

            form.reset();
            document.querySelector('#meter-id').value = '';
            form.hidden = false;
            document.querySelector('#meter-name').focus();
        }

        if (action === 'cancel-meter') {
            document.querySelector('#meter-form').hidden = true;
        }

        if (action === 'select-meter') {
            selectedMeterId = id;
            await renderApp();
        }

        if (action === 'edit-meter') {
            const meter = await meterService.getById(id);

            if (!meter) {
                return;
            }

            document.querySelector('#meter-id').value = meter.id;
            document.querySelector('#meter-name').value = meter.name;
            document.querySelector('#meter-unit').value = meter.unit;

            const form = document.querySelector('#meter-form');
            form.hidden = false;

            document.querySelector('#meter-name').focus();
        }

        if (action === 'delete-meter') {
            if (!confirm(t('meters.deleteConfirm'))) {
                return;
            }

            await meterService.delete(id);

            if (selectedMeterId === id) {
                selectedMeterId = null;
            }

            await renderApp();
        }
    } catch (error) {
        showError(error);
    }
});

// Add or update meter
app.addEventListener('submit', async event => {
    if (event.target.id !== 'meter-form') {
        return;
    }

    event.preventDefault();

    const id = document.querySelector('#meter-id').value;
    const name = document.querySelector('#meter-name').value;
    const unit = document.querySelector('#meter-unit').value;

    try {
        if (id) {
            await meterService.update(Number(id), name, unit);
            selectedMeterId = Number(id);
        } else {
            selectedMeterId = await meterService.add(name, unit);
        }

        await renderApp();
    } catch (error) {
        showError(error);
    }
});

// Language selection
app.addEventListener('change', async event => {
    if (event.target.id !== 'language-select') {
        return;
    }

    await changeLanguage(event.target.value);
    await renderApp();
});

await renderApp();

console.log('Meter Readings database:', db.name);
