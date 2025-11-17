// ============================
// UI-MANAGER.JS - Gerenciador de Interface
// B3 SmallCaps Intelligence Platform v2.0
// ============================

/**
 * GERENCIADOR DE INTERFACE DO USUÁRIO
 *
 * Responsável por:
 * - Renderização de tabelas e dados
 * - Gerenciamento de modais
 * - Sistema de filtros e busca
 * - Ordenação de dados
 * - Comparação de empresas
 * - Interações do usuário
 */

class UIManager {
    constructor() {
        this.companies = [];
        this.filteredCompanies = [];
        this.selectedCompanies = new Set();
        this.currentSort = { field: 'ranking', direction: 'asc' };
        this.filters = {
            search: '',
            pod: 'all',
            sector: 'all',
            scoreMin: 0
        };
    }

    /**
     * INICIALIZAÇÃO
     */
    initialize(companiesData) {
        console.log('🎨 Inicializando UIManager...');
        this.companies = companiesData || [];
        this.filteredCompanies = [...this.companies];
        
        this.setupEventListeners();
        this.populateFilters();
        this.renderTable();
        this.updateStats();
        
        console.log('✅ UIManager inicializado com', this.companies.length, 'empresas');
    }

    /**
     * CONFIGURAR EVENT LISTENERS
     */
    setupEventListeners() {
        // Search input
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filters.search = e.target.value;
                this.applyFilters();
            });
        }

        // Pod filter
        const podFilter = document.getElementById('pod-filter');
        if (podFilter) {
            podFilter.addEventListener('change', (e) => {
                this.filters.pod = e.target.value;
                this.applyFilters();
            });
        }

        // Sector filter
        const sectorFilter = document.getElementById('sector-filter');
        if (sectorFilter) {
            sectorFilter.addEventListener('change', (e) => {
                this.filters.sector = e.target.value;
                this.applyFilters();
            });
        }

        // Score filter
        const scoreFilter = document.getElementById('score-filter');
        if (scoreFilter) {
            scoreFilter.addEventListener('change', (e) => {
                this.filters.scoreMin = parseInt(e.target.value);
                this.applyFilters();
            });
        }

        // Select all checkbox
        const selectAll = document.getElementById('select-all');
        if (selectAll) {
            selectAll.addEventListener('change', (e) => {
                this.toggleSelectAll(e.target.checked);
            });
        }

        // Table sorting
        const sortHeaders = document.querySelectorAll('.th-sort');
        sortHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const field = header.dataset.sort;
                this.sortTable(field);
            });
        });
    }

    /**
     * POPULAR FILTROS
     */
    populateFilters() {
        // Popular setor dropdown
        const sectorFilter = document.getElementById('sector-filter');
        if (sectorFilter) {
            const sectors = [...new Set(this.companies.map(c => c.sector))].sort();
            sectors.forEach(sector => {
                const option = document.createElement('option');
                option.value = sector;
                option.textContent = sector;
                sectorFilter.appendChild(option);
            });
        }
    }

    /**
     * APLICAR FILTROS
     */
    applyFilters() {
        this.filteredCompanies = this.companies.filter(company => {
            // Search filter
            if (this.filters.search) {
                const searchTerm = this.filters.search.toLowerCase();
                const matchesTicker = company.ticker.toLowerCase().includes(searchTerm);
                const matchesName = company.name.toLowerCase().includes(searchTerm);
                if (!matchesTicker && !matchesName) return false;
            }

            // Pod filter
            if (this.filters.pod !== 'all' && company.pod !== this.filters.pod) {
                return false;
            }

            // Sector filter
            if (this.filters.sector !== 'all' && company.sector !== this.filters.sector) {
                return false;
            }

            // Score filter
            if (company.score < this.filters.scoreMin) {
                return false;
            }

            return true;
        });

        this.renderTable();
        this.updateFilteredCount();
    }

    /**
     * ORDENAR TABELA
     */
    sortTable(field) {
        // Toggle direction if same field
        if (this.currentSort.field === field) {
            this.currentSort.direction = this.currentSort.direction === 'asc' ? 'desc' : 'asc';
        } else {
            this.currentSort.field = field;
            this.currentSort.direction = 'asc';
        }

        this.filteredCompanies.sort((a, b) => {
            let aVal = this.getNestedValue(a, field);
            let bVal = this.getNestedValue(b, field);

            // Handle null/undefined
            if (aVal == null) aVal = 0;
            if (bVal == null) bVal = 0;

            // Convert to numbers if possible
            const aNum = parseFloat(aVal);
            const bNum = parseFloat(bVal);
            if (!isNaN(aNum) && !isNaN(bNum)) {
                aVal = aNum;
                bVal = bNum;
            }

            if (this.currentSort.direction === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        this.renderTable();
    }

    /**
     * OBTER VALOR ANINHADO
     */
    getNestedValue(obj, path) {
        return path.split('.').reduce((curr, prop) => curr?.[prop], obj);
    }

    /**
     * RENDERIZAR TABELA
     */
    renderTable() {
        const tbody = document.getElementById('companies-table-body');
        if (!tbody) return;

        tbody.innerHTML = '';

        this.filteredCompanies.forEach(company => {
            const row = this.createTableRow(company);
            tbody.appendChild(row);
        });
    }

    /**
     * CRIAR LINHA DA TABELA
     */
    createTableRow(company) {
        const tr = document.createElement('tr');

        // Checkbox
        const tdCheckbox = document.createElement('td');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'select-checkbox';
        checkbox.checked = this.selectedCompanies.has(company.ticker);
        checkbox.addEventListener('change', (e) => {
            this.toggleCompanySelection(company.ticker, e.target.checked);
        });
        tdCheckbox.appendChild(checkbox);
        tr.appendChild(tdCheckbox);

        // Ranking
        tr.appendChild(this.createCell(company.ranking || '-'));

        // Ticker (clicável)
        const tdTicker = document.createElement('td');
        tdTicker.className = 'ticker-cell';
        tdTicker.textContent = company.ticker;
        tdTicker.onclick = () => this.openAnalysisModal(company);
        tr.appendChild(tdTicker);

        // Name
        tr.appendChild(this.createCell(company.name));

        // Sector
        tr.appendChild(this.createCell(company.sector));

        // Pod
        const tdPod = document.createElement('td');
        tdPod.appendChild(this.createPodBadge(company.pod));
        tr.appendChild(tdPod);

        // Score
        const tdScore = document.createElement('td');
        tdScore.appendChild(this.createScoreBadge(company.score));
        tr.appendChild(tdScore);

        // Price
        tr.appendChild(this.createCell(this.formatCurrency(company.currentPrice)));

        // Upside
        const tdUpside = document.createElement('td');
        tdUpside.className = company.upside > 0 ? 'value-positive' : 'value-negative';
        tdUpside.textContent = this.formatPercentage(company.upside);
        tr.appendChild(tdUpside);

        // ROE
        tr.appendChild(this.createCell(this.formatPercentage(company.metrics?.roe)));

        // P/L
        tr.appendChild(this.createCell(company.metrics?.pe?.toFixed(2) || '-'));

        // DY
        tr.appendChild(this.createCell(this.formatPercentage(company.metrics?.dividendYield)));

        // Target 1Y
        tr.appendChild(this.createCell(this.formatCurrency(company.projections?.target1Y || company.targetPrice)));

        // Actions
        const tdActions = document.createElement('td');
        const btnAnalyze = document.createElement('button');
        btnAnalyze.className = 'btn-analyze';
        btnAnalyze.textContent = 'Analisar';
        btnAnalyze.onclick = () => this.openAnalysisModal(company);
        tdActions.appendChild(btnAnalyze);
        tr.appendChild(tdActions);

        return tr;
    }

    /**
     * CRIAR CÉLULA
     */
    createCell(content) {
        const td = document.createElement('td');
        td.textContent = content || '-';
        return td;
    }

    /**
     * CRIAR BADGE DE POD
     */
    createPodBadge(pod) {
        const badge = document.createElement('span');
        badge.className = 'pod-badge';
        
        if (pod.includes('Secular')) {
            badge.classList.add('pod-secular');
            badge.textContent = '🚀 Secular';
        } else if (pod.includes('Global')) {
            badge.classList.add('pod-global');
            badge.textContent = '🌍 Global';
        } else if (pod.includes('Selic')) {
            badge.classList.add('pod-selic');
            badge.textContent = '💰 Selic';
        } else if (pod.includes('Sell')) {
            badge.classList.add('pod-sell');
            badge.textContent = '⛔ Sell';
        } else {
            badge.classList.add('pod-na');
            badge.textContent = '📊 N/A';
        }
        
        return badge;
    }

    /**
     * CRIAR BADGE DE SCORE
     */
    createScoreBadge(score) {
        const badge = document.createElement('span');
        badge.className = 'score-badge';
        badge.textContent = score || '-';
        
        if (score >= 80) {
            badge.classList.add('score-excellent');
        } else if (score >= 70) {
            badge.classList.add('score-good');
        } else if (score >= 60) {
            badge.classList.add('score-moderate');
        } else {
            badge.classList.add('score-poor');
        }
        
        return badge;
    }

    /**
     * ABRIR MODAL DE ANÁLISE
     */
    openAnalysisModal(company) {
        const modal = document.getElementById('analysis-modal');
        if (!modal) return;

        // Preencher header
        document.getElementById('modal-ticker').textContent = company.ticker;
        document.getElementById('modal-company').textContent = company.name;

        // Preencher body
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = this.generateModalContent(company);

        // Mostrar modal
        modal.classList.add('active');
    }

    /**
     * GERAR CONTEÚDO DO MODAL
     */
    generateModalContent(company) {
        return `
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 32px;">
                <!-- Métricas Principais -->
                <div>
                    <h3 style="font-size: 20px; margin-bottom: 16px; color: var(--primary);">📊 Métricas Fundamentais</h3>
                    <div style="display: grid; gap: 12px;">
                        ${this.createMetricRow('Score Global', company.score)}
                        ${this.createMetricRow('Preço Atual', this.formatCurrency(company.currentPrice))}
                        ${this.createMetricRow('Target 1Y', this.formatCurrency(company.projections?.target1Y || company.targetPrice))}
                        ${this.createMetricRow('Upside', this.formatPercentage(company.upside), company.upside > 0)}
                        ${this.createMetricRow('P/L', company.metrics?.pe?.toFixed(2))}
                        ${this.createMetricRow('ROE', this.formatPercentage(company.metrics?.roe))}
                        ${this.createMetricRow('ROIC', this.formatPercentage(company.metrics?.roic))}
                        ${this.createMetricRow('DY', this.formatPercentage(company.metrics?.dividendYield))}
                    </div>
                </div>

                <!-- Projeções -->
                <div>
                    <h3 style="font-size: 20px; margin-bottom: 16px; color: var(--primary);">🎯 Projeções Temporais</h3>
                    <div style="display: grid; gap: 12px;">
                        ${this.createMetricRow('Target 1Y', this.formatCurrency(company.projections?.target1Y))}
                        ${this.createMetricRow('Target 3Y', this.formatCurrency(company.projections?.target3Y))}
                        ${this.createMetricRow('Target 5Y', this.formatCurrency(company.projections?.target5Y))}
                        ${this.createMetricRow('Target 10Y', this.formatCurrency(company.projections?.target10Y))}
                    </div>
                    
                    <h3 style="font-size: 20px; margin: 24px 0 16px; color: var(--primary);">📈 Performance</h3>
                    <div style="display: grid; gap: 12px;">
                        ${this.createMetricRow('YTD', this.formatPercentage(company.performance?.ytd), company.performance?.ytd > 0)}
                        ${this.createMetricRow('1 Ano', this.formatPercentage(company.performance?.oneYear), company.performance?.oneYear > 0)}
                        ${this.createMetricRow('3 Anos', this.formatPercentage(company.performance?.threeYears), company.performance?.threeYears > 0)}
                    </div>
                </div>
            </div>

            <!-- Catalisadores e Riscos -->
            <div style="margin-top: 32px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px;">
                ${company.catalysts && company.catalysts.length > 0 ? `
                    <div>
                        <h3 style="font-size: 18px; margin-bottom: 12px; color: var(--success);">✅ Catalisadores</h3>
                        <ul style="list-style: none; padding: 0;">
                            ${company.catalysts.map(c => `<li style="padding: 8px 0; border-bottom: 1px solid var(--border-secondary);">• ${c}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                
                ${company.risks && company.risks.length > 0 ? `
                    <div>
                        <h3 style="font-size: 18px; margin-bottom: 12px; color: var(--danger);">⚠️ Riscos</h3>
                        <ul style="list-style: none; padding: 0;">
                            ${company.risks.map(r => `<li style="padding: 8px 0; border-bottom: 1px solid var(--border-secondary);">• ${r}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
    }

    /**
     * CRIAR LINHA DE MÉTRICA
     */
    createMetricRow(label, value, isPositive = null) {
        const colorClass = isPositive !== null ? (isPositive ? 'value-positive' : 'value-negative') : '';
        return `
            <div style="display: flex; justify-content: space-between; padding: 10px; background: rgba(255,255,255,0.03); border-radius: 8px;">
                <span style="color: var(--text-secondary);">${label}</span>
                <span class="${colorClass}" style="font-weight: 600;">${value || '-'}</span>
            </div>
        `;
    }

    /**
     * TOGGLE SELEÇÃO DE EMPRESA
     */
    toggleCompanySelection(ticker, selected) {
        if (selected) {
            this.selectedCompanies.add(ticker);
        } else {
            this.selectedCompanies.delete(ticker);
        }

        this.updateCompareButton();
    }

    /**
     * TOGGLE SELECIONAR TODOS
     */
    toggleSelectAll(checked) {
        this.selectedCompanies.clear();
        
        if (checked) {
            this.filteredCompanies.forEach(company => {
                this.selectedCompanies.add(company.ticker);
            });
        }

        // Update all checkboxes
        document.querySelectorAll('.select-checkbox:not(#select-all)').forEach(cb => {
            cb.checked = checked;
        });

        this.updateCompareButton();
    }

    /**
     * ATUALIZAR BOTÃO DE COMPARAÇÃO
     */
    updateCompareButton() {
        const compareBtn = document.getElementById('compare-btn');
        const compareCount = document.getElementById('compare-count');
        
        if (compareBtn && compareCount) {
            const count = this.selectedCompanies.size;
            compareCount.textContent = count;
            compareBtn.disabled = count < 2;
        }
    }

    /**
     * ABRIR MODAL DE COMPARAÇÃO
     */
    openCompareModal() {
        const modal = document.getElementById('compare-modal');
        if (!modal || this.selectedCompanies.size < 2) return;

        const selectedCompanies = this.companies.filter(c => this.selectedCompanies.has(c.ticker));
        const compareGrid = document.getElementById('compare-grid');
        
        compareGrid.innerHTML = selectedCompanies.map(company => `
            <div style="background: var(--card-bg); border: 1px solid var(--border-primary); border-radius: 12px; padding: 24px;">
                <h3 style="font-size: 24px; font-weight: 800; color: var(--primary); margin-bottom: 8px;">${company.ticker}</h3>
                <p style="color: var(--text-secondary); margin-bottom: 20px;">${company.name}</p>
                
                <div style="display: grid; gap: 8px;">
                    ${this.createMetricRow('Score', company.score)}
                    ${this.createMetricRow('Upside', this.formatPercentage(company.upside), company.upside > 0)}
                    ${this.createMetricRow('ROE', this.formatPercentage(company.metrics?.roe))}
                    ${this.createMetricRow('P/L', company.metrics?.pe?.toFixed(2))}
                    ${this.createMetricRow('DY', this.formatPercentage(company.metrics?.dividendYield))}
                </div>
            </div>
        `).join('');

        modal.classList.add('active');
    }

    /**
     * ATUALIZAR ESTATÍSTICAS
     */
    updateStats() {
        // Total companies
        const totalEl = document.getElementById('total-companies');
        if (totalEl) totalEl.textContent = this.companies.length;

        // Strong Buy count
        const strongBuyCount = this.companies.filter(c => c.recommendation === 'STRONG BUY').length;
        const strongBuyEl = document.getElementById('strong-buy-count');
        if (strongBuyEl) strongBuyEl.textContent = strongBuyCount;

        // Average upside
        const avgUpside = this.companies.reduce((sum, c) => sum + (c.upside || 0), 0) / this.companies.length;
        const avgUpsideEl = document.getElementById('avg-upside');
        if (avgUpsideEl) avgUpsideEl.textContent = this.formatPercentage(avgUpside);
    }

    /**
     * ATUALIZAR CONTADOR DE FILTRADOS
     */
    updateFilteredCount() {
        const countEl = document.getElementById('filtered-count');
        if (countEl) countEl.textContent = this.filteredCompanies.length;
    }

    /**
     * FORMATAÇÃO
     */
    formatCurrency(value) {
        if (!value) return '-';
        return `R$ ${value.toFixed(2)}`;
    }

    formatPercentage(value) {
        if (value == null) return '-';
        const sign = value > 0 ? '+' : '';
        return `${sign}${value.toFixed(2)}%`;
    }
}

/**
 * FUNÇÕES GLOBAIS PARA MODAIS
 */
function closeAnalysisModal() {
    const modal = document.getElementById('analysis-modal');
    if (modal) modal.classList.remove('active');
}

function closeCompareModal() {
    const modal = document.getElementById('compare-modal');
    if (modal) modal.classList.remove('active');
}

function openCompareModal() {
    if (window.uiManager) {
        window.uiManager.openCompareModal();
    }
}

function clearFilters() {
    if (window.uiManager) {
        document.getElementById('search-input').value = '';
        document.getElementById('pod-filter').value = 'all';
        document.getElementById('sector-filter').value = 'all';
        document.getElementById('score-filter').value = '0';
        
        window.uiManager.filters = {
            search: '',
            pod: 'all',
            sector: 'all',
            scoreMin: 0
        };
        
        window.uiManager.applyFilters();
    }
}

console.log('✅ ui-manager.js carregado');