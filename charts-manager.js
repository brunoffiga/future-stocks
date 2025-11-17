// ============================
// CHARTS-MANAGER.JS - Gerenciador de Gráficos
// B3 SmallCaps Intelligence Platform v2.0
// ============================

/**
 * GERENCIADOR DE GRÁFICOS E SIMULADOR
 *
 * Responsável por:
 * - Renderização de gráficos com Chart.js
 * - Gerenciamento de tabs (Gráficos / Simulador)
 * - Simulação de portfólio
 * - Visualizações interativas
 */

class ChartsManager {
    constructor() {
        this.companies = [];
        this.charts = {};
        this.selectedStocks = new Set();
        this.currentTab = 'charts';
    }

    /**
     * INICIALIZAÇÃO
     */
    initialize(companiesData) {
        console.log('📊 Inicializando ChartsManager...');
        this.companies = companiesData || [];
        
        this.setupTabNavigation();
        this.setupCompanySelector();
        this.setupStockChips();
        this.initializeCharts();
        
        console.log('✅ ChartsManager inicializado');
    }

    /**
     * CONFIGURAR NAVEGAÇÃO DE TABS
     */
    setupTabNavigation() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                this.switchTab(tab);
            });
        });
    }

    /**
     * TROCAR TAB
     */
    switchTab(tabName) {
        // Update buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });

        this.currentTab = tabName;

        // Refresh charts if needed
        if (tabName === 'charts') {
            setTimeout(() => this.refreshAllCharts(), 100);
        }
    }

    /**
     * CONFIGURAR SELETOR DE EMPRESA
     */
    setupCompanySelector() {
        const selector = document.getElementById('company-selector');
        if (!selector) return;

        // Populate options
        this.companies
            .sort((a, b) => (a.ranking || 999) - (b.ranking || 999))
            .forEach(company => {
                const option = document.createElement('option');
                option.value = company.ticker;
                option.textContent = `${company.ticker} - ${company.name}`;
                selector.appendChild(option);
            });

        // Event listener
        selector.addEventListener('change', (e) => {
            const ticker = e.target.value;
            if (ticker) {
                this.renderCompanyCharts(ticker);
            }
        });
    }

    /**
     * RENDERIZAR GRÁFICOS DE EMPRESA
     */
    renderCompanyCharts(ticker) {
        const company = this.companies.find(c => c.ticker === ticker);
        if (!company) return;

        this.renderRadarChart(company);
        this.renderPriceProjectionChart(company);
        this.renderMetricsChart(company);
        this.renderPerformanceChart(company);
    }

    /**
     * INICIALIZAR GRÁFICOS GERAIS
     */
    initializeCharts() {
        this.renderPodDistributionChart();
        this.renderTop10Chart();
        this.renderRiskReturnMatrix();
    }

    /**
     * GRÁFICO RADAR - SCORE MULTIDIMENSIONAL
     */
    renderRadarChart(company) {
        const canvas = document.getElementById('radarChart');
        if (!canvas) return;

        // Destroy existing chart
        if (this.charts.radar) {
            this.charts.radar.destroy();
        }

        // Simulate scores (em produção, vir do scoring-engine)
        const scores = {
            'Qualidade': company.metrics?.roe > 30 ? 90 : 70,
            'Valor': company.metrics?.pe < 15 ? 85 : 60,
            'Crescimento': company.metrics?.revenueGrowth > 20 ? 90 : 65,
            'Momentum': company.performance?.ytd > 0 ? 80 : 50,
            'Dividend': company.metrics?.dividendYield > 5 ? 85 : 55,
            'Eficiência': company.metrics?.roic > 20 ? 88 : 65
        };

        this.charts.radar = new Chart(canvas, {
            type: 'radar',
            data: {
                labels: Object.keys(scores),
                datasets: [{
                    label: company.ticker,
                    data: Object.values(scores),
                    backgroundColor: 'rgba(10, 132, 255, 0.2)',
                    borderColor: 'rgba(10, 132, 255, 1)',
                    borderWidth: 2,
                    pointBackgroundColor: 'rgba(10, 132, 255, 1)',
                    pointBorderColor: '#fff',
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            stepSize: 20,
                            color: 'rgba(255, 255, 255, 0.5)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        pointLabels: {
                            color: 'rgba(255, 255, 255, 0.8)',
                            font: { size: 12, weight: 600 }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    /**
     * GRÁFICO DE PROJEÇÃO DE PREÇOS
     */
    renderPriceProjectionChart(company) {
        const canvas = document.getElementById('priceProjectionChart');
        if (!canvas) return;

        if (this.charts.projection) {
            this.charts.projection.destroy();
        }

        const currentPrice = company.currentPrice;
        const projections = company.projections || {};

        this.charts.projection = new Chart(canvas, {
            type: 'line',
            data: {
                labels: ['Atual', '1 Ano', '3 Anos', '5 Anos', '10 Anos'],
                datasets: [{
                    label: 'Projeção de Preço',
                    data: [
                        currentPrice,
                        projections.target1Y || currentPrice,
                        projections.target3Y || currentPrice * 1.5,
                        projections.target5Y || currentPrice * 2,
                        projections.target10Y || currentPrice * 3
                    ],
                    borderColor: '#30d158',
                    backgroundColor: 'rgba(48, 209, 88, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            callback: (value) => `R$ ${value.toFixed(2)}`
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => `R$ ${context.parsed.y.toFixed(2)}`
                        }
                    }
                }
            }
        });
    }

    /**
     * GRÁFICO DE MÉTRICAS FUNDAMENTAIS
     */
    renderMetricsChart(company) {
        const canvas = document.getElementById('metricsChart');
        if (!canvas) return;

        if (this.charts.metrics) {
            this.charts.metrics.destroy();
        }

        const metrics = company.metrics || {};

        this.charts.metrics = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: ['ROE', 'ROIC', 'Margem EBITDA', 'DY', 'FCF Yield'],
                datasets: [{
                    label: 'Métricas (%)',
                    data: [
                        metrics.roe || 0,
                        metrics.roic || 0,
                        metrics.ebitdaMargin || 0,
                        metrics.dividendYield || 0,
                        metrics.fcfYield || 0
                    ],
                    backgroundColor: [
                        'rgba(10, 132, 255, 0.8)',
                        'rgba(48, 209, 88, 0.8)',
                        'rgba(191, 90, 242, 0.8)',
                        'rgba(255, 159, 10, 0.8)',
                        'rgba(0, 212, 255, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            callback: (value) => `${value}%`
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    /**
     * GRÁFICO DE PERFORMANCE HISTÓRICA
     */
    renderPerformanceChart(company) {
        const canvas = document.getElementById('performanceChart');
        if (!canvas) return;

        if (this.charts.performance) {
            this.charts.performance.destroy();
        }

        const perf = company.performance || {};

        this.charts.performance = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: ['YTD', '1 Ano', '3 Anos'],
                datasets: [{
                    data: [
                        perf.ytd || 0,
                        perf.oneYear || 0,
                        perf.threeYears || 0
                    ],
                    backgroundColor: [
                        (perf.ytd || 0) > 0 ? 'rgba(48, 209, 88, 0.8)' : 'rgba(255, 69, 58, 0.8)',
                        (perf.oneYear || 0) > 0 ? 'rgba(48, 209, 88, 0.8)' : 'rgba(255, 69, 58, 0.8)',
                        (perf.threeYears || 0) > 0 ? 'rgba(48, 209, 88, 0.8)' : 'rgba(255, 69, 58, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            callback: (value) => `${value}%`
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    /**
     * GRÁFICO DE DISTRIBUIÇÃO POR POD
     */
    renderPodDistributionChart() {
        const canvas = document.getElementById('podDistributionChart');
        if (!canvas) return;

        const podCounts = {};
        this.companies.forEach(c => {
            const pod = c.pod || 'N/A';
            podCounts[pod] = (podCounts[pod] || 0) + 1;
        });

        this.charts.podDist = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: Object.keys(podCounts),
                datasets: [{
                    data: Object.values(podCounts),
                    backgroundColor: [
                        'rgba(10, 132, 255, 0.8)',
                        'rgba(48, 209, 88, 0.8)',
                        'rgba(191, 90, 242, 0.8)',
                        'rgba(255, 69, 58, 0.8)',
                        'rgba(142, 142, 147, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            padding: 15
                        }
                    }
                }
            }
        });
    }

    /**
     * GRÁFICO TOP 10 POR SCORE
     */
    renderTop10Chart() {
        const canvas = document.getElementById('top10Chart');
        if (!canvas) return;

        const top10 = [...this.companies]
            .sort((a, b) => (b.score || 0) - (a.score || 0))
            .slice(0, 10);

        this.charts.top10 = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: top10.map(c => c.ticker),
                datasets: [{
                    data: top10.map(c => c.score || 0),
                    backgroundColor: 'rgba(10, 132, 255, 0.8)'
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    /**
     * MATRIZ RISCO-RETORNO
     */
    renderRiskReturnMatrix() {
        const canvas = document.getElementById('riskReturnChart');
        if (!canvas) return;

        const data = this.companies.map(c => ({
            x: c.metrics?.beta || 1,
            y: c.upside || 0,
            ticker: c.ticker,
            score: c.score || 0
        }));

        this.charts.riskReturn = new Chart(canvas, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Empresas',
                    data: data,
                    backgroundColor: data.map(d => {
                        if (d.score >= 80) return 'rgba(48, 209, 88, 0.7)';
                        if (d.score >= 70) return 'rgba(10, 132, 255, 0.7)';
                        if (d.score >= 60) return 'rgba(255, 159, 10, 0.7)';
                        return 'rgba(255, 69, 58, 0.7)';
                    }),
                    pointRadius: 8,
                    pointHoverRadius: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Risco (Beta)',
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Upside (%)',
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const point = context.raw;
                                return [
                                    `Ticker: ${point.ticker}`,
                                    `Beta: ${point.x.toFixed(2)}`,
                                    `Upside: ${point.y.toFixed(2)}%`,
                                    `Score: ${point.score}`
                                ];
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * REFRESH ALL CHARTS
     */
    refreshAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart && chart.update) {
                chart.update();
            }
        });
    }

    /**
     * CONFIGURAR CHIPS DE AÇÕES
     */
    setupStockChips() {
        const container = document.getElementById('stock-chips');
        if (!container) return;

        this.companies
            .sort((a, b) => (b.score || 0) - (a.score || 0))
            .forEach(company => {
                const chip = document.createElement('div');
                chip.className = 'stock-chip';
                chip.dataset.ticker = company.ticker;
                
                chip.innerHTML = `
                    <span class="chip-ticker">${company.ticker}</span>
                    <span class="chip-name">${company.name}</span>
                `;
                
                chip.addEventListener('click', () => {
                    this.toggleStockSelection(company.ticker);
                    chip.classList.toggle('selected');
                });
                
                container.appendChild(chip);
            });
    }

    /**
     * TOGGLE SELEÇÃO DE AÇÃO
     */
    toggleStockSelection(ticker) {
        if (this.selectedStocks.has(ticker)) {
            this.selectedStocks.delete(ticker);
        } else {
            this.selectedStocks.add(ticker);
        }
        
        this.updateSelectedCount();
    }

    /**
     * ATUALIZAR CONTADOR DE SELECIONADAS
     */
    updateSelectedCount() {
        const countEl = document.getElementById('selected-count');
        if (countEl) {
            countEl.textContent = this.selectedStocks.size;
        }
    }

    /**
     * EXECUTAR SIMULAÇÃO
     */
    runSimulation() {
        if (this.selectedStocks.size === 0) {
            alert('Selecione pelo menos uma ação para simular');
            return;
        }

        const amount = parseFloat(document.getElementById('investment-amount').value);
        const strategy = document.getElementById('strategy-selector').value;
        const horizon = parseInt(document.getElementById('time-horizon').value);

        const selectedCompanies = this.companies.filter(c => this.selectedStocks.has(c.ticker));
        
        // Calcular alocação por estratégia
        const allocation = this.calculateAllocation(selectedCompanies, strategy);
        
        // Calcular projeções
        const results = this.calculateProjections(allocation, amount, horizon);
        
        // Mostrar resultados
        this.displaySimulationResults(results);
    }

    /**
     * CALCULAR ALOCAÇÃO
     */
    calculateAllocation(companies, strategy) {
        let weights;
        
        if (strategy === 'aggressive') {
            // Pesos por upside
            weights = companies.map(c => c.upside || 0);
        } else if (strategy === 'balanced') {
            // Pesos por score
            weights = companies.map(c => c.score || 0);
        } else {
            // Conservadora: pesos por ROE
            weights = companies.map(c => c.metrics?.roe || 0);
        }
        
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        
        return companies.map((company, i) => ({
            ticker: company.ticker,
            name: company.name,
            weight: (weights[i] / totalWeight) * 100,
            upside: company.upside || 0,
            targetPrice: company.projections?.[`target${horizon}Y`] || company.targetPrice
        }));
    }

    /**
     * CALCULAR PROJEÇÕES
     */
    calculateProjections(allocation, monthlyAmount, years) {
        const totalMonths = years * 12;
        const totalInvested = monthlyAmount * totalMonths;
        
        let projectedValue = 0;
        const details = [];
        
        allocation.forEach(item => {
            const allocated = totalInvested * (item.weight / 100);
            const projected = allocated * (1 + item.upside / 100);
            projectedValue += projected;
            
            details.push({
                ...item,
                allocated: allocated,
                projected: projected
            });
        });
        
        const totalReturn = ((projectedValue - totalInvested) / totalInvested) * 100;
        const cagr = (Math.pow(projectedValue / totalInvested, 1 / years) - 1) * 100;
        
        return {
            totalInvested,
            projectedValue,
            totalReturn,
            cagr,
            details
        };
    }

    /**
     * EXIBIR RESULTADOS DA SIMULAÇÃO
     */
    displaySimulationResults(results) {
        const section = document.getElementById('simulation-results');
        section.style.display = 'block';
        
        // Update summary
        document.getElementById('total-invested').textContent = `R$ ${results.totalInvested.toFixed(2)}`;
        document.getElementById('projected-value').textContent = `R$ ${results.projectedValue.toFixed(2)}`;
        document.getElementById('expected-return').textContent = `+${results.totalReturn.toFixed(2)}%`;
        document.getElementById('cagr').textContent = `${results.cagr.toFixed(2)}%`;
        
        // Render allocation chart
        this.renderAllocationChart(results.details);
        
        // Render projection chart
        this.renderProjectionTimeline(results);
        
        // Render allocation table
        this.renderAllocationTable(results.details);
        
        // Scroll to results
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /**
     * GRÁFICO DE ALOCAÇÃO
     */
    renderAllocationChart(details) {
        const canvas = document.getElementById('allocationChart');
        if (!canvas) return;

        if (this.charts.allocation) {
            this.charts.allocation.destroy();
        }

        this.charts.allocation = new Chart(canvas, {
            type: 'pie',
            data: {
                labels: details.map(d => d.ticker),
                datasets: [{
                    data: details.map(d => d.weight),
                    backgroundColor: [
                        'rgba(10, 132, 255, 0.8)',
                        'rgba(48, 209, 88, 0.8)',
                        'rgba(191, 90, 242, 0.8)',
                        'rgba(255, 159, 10, 0.8)',
                        'rgba(0, 212, 255, 0.8)',
                        'rgba(255, 69, 58, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            padding: 15
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                return `${label}: ${value.toFixed(2)}%`;
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * GRÁFICO DE PROJEÇÃO TEMPORAL
     */
    renderProjectionTimeline(results) {
        const canvas = document.getElementById('projectionChart');
        if (!canvas) return;

        if (this.charts.projectionLine) {
            this.charts.projectionLine.destroy();
        }

        // Simulate monthly growth
        const months = 12;
        const monthlyData = [];
        for (let i = 0; i <= months; i++) {
            const invested = results.totalInvested * (i / months);
            const projected = results.projectedValue * (i / months);
            monthlyData.push({ invested, projected });
        }

        this.charts.projectionLine = new Chart(canvas, {
            type: 'line',
            data: {
                labels: monthlyData.map((_, i) => `Mês ${i}`),
                datasets: [
                    {
                        label: 'Investido',
                        data: monthlyData.map(d => d.invested),
                        borderColor: 'rgba(142, 142, 147, 0.8)',
                        backgroundColor: 'rgba(142, 142, 147, 0.1)',
                        borderWidth: 2,
                        fill: true
                    },
                    {
                        label: 'Projetado',
                        data: monthlyData.map(d => d.projected),
                        borderColor: 'rgba(48, 209, 88, 0.8)',
                        backgroundColor: 'rgba(48, 209, 88, 0.1)',
                        borderWidth: 3,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            callback: (value) => `R$ ${value.toFixed(0)}`
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        labels: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    }
                }
            }
        });
    }

    /**
     * RENDERIZAR TABELA DE ALOCAÇÃO
     */
    renderAllocationTable(details) {
        const tbody = document.getElementById('allocation-table-body');
        if (!tbody) return;

        tbody.innerHTML = details.map(item => `
            <tr>
                <td style="font-weight: 700; color: var(--primary);">${item.ticker}</td>
                <td>${item.name}</td>
                <td>${item.weight.toFixed(2)}%</td>
                <td>R$ ${item.allocated.toFixed(2)}</td>
                <td class="value-positive">+${item.upside.toFixed(2)}%</td>
                <td style="font-weight: 600; color: var(--success);">R$ ${item.projected.toFixed(2)}</td>
            </tr>
        `).join('');
    }
}

/**
 * FUNÇÕES GLOBAIS
 */
function switchTab(tabName) {
    if (window.chartsManager) {
        window.chartsManager.switchTab(tabName);
    }
}

function runSimulation() {
    if (window.chartsManager) {
        window.chartsManager.runSimulation();
    }
}

console.log('✅ charts-manager.js carregado');