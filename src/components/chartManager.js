
import Chart from 'chart.js/auto';
import { t } from '../i18n/index.js';

let currentChart = null;

export function renderChartManager(readings, meter) {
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
            <h2>${t('charts.title')}</h2>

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
