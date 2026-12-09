
import Chart from 'chart.js/auto';
import { t } from '../i18n/index.js';

let currentChart = null;

function formatLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function subtractMonths(date, months) {
    const result = new Date(date);
    const originalDay = result.getDate();

    result.setDate(1);
    result.setMonth(result.getMonth() - months);

    const lastDay = new Date(
        result.getFullYear(),
        result.getMonth() + 1,
        0
    ).getDate();

    result.setDate(Math.min(originalDay, lastDay));

    return result;
}

export function filterReadingsByPeriod(
    readings,
    period,
    customStartDate = '',
    customEndDate = ''
) {
    if (period === 'all') {
        return readings;
    }

    if (period === 'custom') {
        if (
            customStartDate &&
            customEndDate &&
            customStartDate > customEndDate
        ) {
            return [];
        }

        return readings.filter(reading => {
            if (customStartDate && reading.date < customStartDate) {
                return false;
            }

            if (customEndDate && reading.date > customEndDate) {
                return false;
            }

            return true;
        });
    }

    const today = new Date();
    const todayString = formatLocalDate(today);

    let startDate;

    if (period === 'last30Days') {
        const start = new Date(today);
        start.setDate(start.getDate() - 29);
        startDate = formatLocalDate(start);
    } else {
        const months = {
            last3Months: 3,
            last6Months: 6,
            last12Months: 12
        };

        if (!months[period]) {
            return readings;
        }

        startDate = formatLocalDate(
            subtractMonths(today, months[period])
        );
    }

    return readings.filter(reading =>
        reading.date >= startDate &&
        reading.date <= todayString
    );
}

export function renderChartManager(
        readings,
        meter,
        selectedPeriod,
        customStartDate,
        customEndDate
    ) {
    if (!meter) {
        return `
            <section class="chart-manager">
                <h2>${t('charts.title')}</h2>
                <p class="empty-message">${t('charts.noMeter')}</p>
            </section>
        `;
    }

    if (readings.length === 0) {
        return `
            <section class="chart-manager">
                <h2>${t('charts.title')}</h2>
                <p class="empty-message">${t('charts.empty')}</p>
            </section>
        `;
    }

    return `
        <section class="chart-manager">
            <div class="chart-header">
                <h2>${t('charts.title')}</h2>

                <div class="chart-period">
                    <label for="chart-period">
                    ${t('period.label')}
                    </label>

                    <select id="chart-period">
                        <option value="last30Days" ${selectedPeriod === 'last30Days' ? 'selected' : ''}>
                            ${t('period.last30Days')}
                        </option>
                        <option value="last3Months" ${selectedPeriod === 'last3Months' ? 'selected' : ''}>
                            ${t('period.last3Months')}
                        </option>
                        <option value="last6Months" ${selectedPeriod === 'last6Months' ? 'selected' : ''}>
                            ${t('period.last6Months')}
                        </option>
                        <option value="last12Months" ${selectedPeriod === 'last12Months' ? 'selected' : ''}>
                            ${t('period.last12Months')}
                        </option>
                        <option value="all" ${selectedPeriod === 'all' ? 'selected' : ''}>
                            ${t('period.all')}
                        </option>
                        <option value="custom" ${selectedPeriod === 'custom' ? 'selected' : ''}>
                            ${t('period.custom')}
                        </option>
                    </select>
                </div>
    </div>
                ${selectedPeriod === 'custom' ? `
                    <div class="custom-period">
                        <label for="chart-period-from">
                            ${t('period.from')}
                        </label>
                        <input
                            type="date"
                            id="chart-period-from"
                            value="${customStartDate}"
                        >

                        <label for="chart-period-to">
                            ${t('period.to')}
                        </label>
                        <input
                            type="date"
                            id="chart-period-to"
                            value="${customEndDate}"
                        >
                    </div>
                ` : ''}
                ${customStartDate && customEndDate &&
                    customStartDate > customEndDate ? `
                        <p class="error-message">
                            ${t('period.invalidRange')}
                        </p>
                    ` : ''}
            </div>

            <div class="chart-container">
                <canvas id="readings-chart"></canvas>
            </div>
        </section>
    `;
}

export function createReadingsChart(canvas, readings, meter) {
    destroyReadingsChart();

    if (!canvas || !meter || readings.length === 0) {
        return;
    }

    // Chart data must be chronological.
    const sortedReadings = [...readings].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    const labels = sortedReadings.map(reading => reading.date);

    const values = sortedReadings.map(
        reading => reading.value
    );

    currentChart = new Chart(canvas, {
        type: 'line',

        data: {
            labels,

            datasets: [{
                label: `${meter.name} (${meter.unit})`,
                data: values,

                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',

                borderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,

                tension: 0.2,
                fill: true
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                mode: 'index',
                intersect: false
            },

            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },

                tooltip: {
                    callbacks: {
                        label(context) {
                            return `${context.parsed.y} ${meter.unit}`;
                        }
                    }
                }
            },

            scales: {
                x: {
                    title: {
                        display: true,
                        text: t('charts.date')
                    }
                },

                y: {
                    title: {
                        display: true,
                        text: `${t('charts.value')} (${meter.unit})`
                    }
                }
            }
        }
    });
}

export function destroyReadingsChart() {
    if (currentChart) {
        currentChart.destroy();
        currentChart = null;
    }
}
