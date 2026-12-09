
import './styles/main.css';

import {
    t,
    changeLanguage,
    supportedLanguages
} from './i18n/index.js';

import { db } from './db/database.js';

import { meterService } from './services/meterService.js';
import { readingService } from './services/readingService.js';

import { renderMeterManager } from './components/meterManager.js';
import { renderReadingManager } from './components/readingManager.js';

import {
    renderChartManager,
    createReadingsChart,
    destroyReadingsChart,
    filterReadingsByPeriod
} from './components/chartManager.js';

import packageJson from '../package.json';

const appVersion = packageJson.version;

const app = document.querySelector('#app');

let activeTab = 'measurements';
let selectedMeterId = null;
let currentMeters = [];
let currentReadings = [];
let selectedChartPeriod = 'last3Months';
let customStartDate = '';
let customEndDate = '';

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

function getTodayDate() {
    const now = new Date();
    const localDate = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
}

function showError(error) {
    console.error(error);
    alert(t(error.message || 'common.error'));
}

async function renderApp() {
    destroyReadingsChart();

    currentMeters = await meterService.getAll();

    if (!currentMeters.some(meter => meter.id === selectedMeterId)) {
        selectedMeterId = currentMeters[0]?.id ?? null;
    }

    const selectedMeter = currentMeters.find(
        meter => meter.id === selectedMeterId
    ) ?? null;

    currentReadings = selectedMeter
        ? await readingService.getAllByMeterId(selectedMeterId)
        : [];

    const chartReadings = filterReadingsByPeriod(
        currentReadings,
        selectedChartPeriod,
        customStartDate,
        customEndDate
    );
    const language = getCurrentLanguage();

    document.documentElement.lang = language;
    document.title = t('app.title');

    app.innerHTML = `
        <header class="app-header">
            <h1>${t('app.title')}</h1>

            <p class="subtitle">
                ${t('app.subtitle')}
                <span class="app-version">v. ${appVersion}</span>
            </p>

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
                  ? `
                      ${renderMeterManager(currentMeters, selectedMeterId)}

                      ${selectedMeter
                          ? renderReadingManager(
                              currentReadings,
                              selectedMeter
                          )
                          : ''
                      }
                  `
                  : activeTab === 'charts'
                      ? renderChartManager(
                          currentReadings,
                          selectedMeter,
                          selectedChartPeriod,
                          customStartDate,
                          customEndDate
                      )
                      : `<section class="tab-panel">
                          ${t(`navigation.${activeTab}`)}
                      </section>`
              }
          </main>
    `;

    if (activeTab === 'charts') {
        const canvas = document.querySelector('#readings-chart');

        if (canvas) {
            createReadingsChart(
                canvas,
                chartReadings,
                selectedMeter
            );
        }
    }
}

// Navigation and meter/reading actions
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
        // Meter actions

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

        // Reading actions

        if (action === 'add-reading') {
            const form = document.querySelector('#reading-form');

            form.reset();

            document.querySelector('#reading-id').value = '';
            document.querySelector('#reading-date').value = getTodayDate();

            form.hidden = false;
            document.querySelector('#reading-date').focus();
        }

        if (action === 'cancel-reading') {
            document.querySelector('#reading-form').hidden = true;
        }

        if (action === 'edit-reading') {
            const reading = await readingService.getById(id);

            if (!reading) {
                return;
            }

            document.querySelector('#reading-id').value = reading.id;
            document.querySelector('#reading-date').value = reading.date;
            document.querySelector('#reading-value').value = reading.value;

            const form = document.querySelector('#reading-form');
            form.hidden = false;

            document.querySelector('#reading-date').focus();
        }

        if (action === 'delete-reading') {
            if (!confirm(t('readings.deleteConfirm'))) {
                return;
            }

            await readingService.delete(id);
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

// Add or update reading
app.addEventListener('submit', async event => {
    if (event.target.id !== 'reading-form') {
        return;
    }

    event.preventDefault();

    const id = document.querySelector('#reading-id').value;
    const date = document.querySelector('#reading-date').value;
    const value = document.querySelector('#reading-value').value;

    try {
        if (id) {
            await readingService.update(
                Number(id),
                date,
                value
            );
        } else {
            await readingService.add(
                selectedMeterId,
                date,
                value
            );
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

app.addEventListener('change', async (event) => {
    if (event.target.id === 'chart-period') {
        selectedChartPeriod = event.target.value;
        await renderApp();
    }

    if (event.target.id === 'chart-period-from') {
        customStartDate = event.target.value;
        await renderApp();
    }

    if (event.target.id === 'chart-period-to') {
        customEndDate = event.target.value;
        await renderApp();
    }
});

await renderApp();

console.log('Meter Readings database:', db.name);
