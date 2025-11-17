// ============================
// APP.JS - Orquestrador Principal
// B3 SmallCaps Intelligence Platform v2.0
// ============================

/**
 * ORQUESTRADOR PRINCIPAL DA APLICAÇÃO
 *
 * Responsável por:
 * - Inicialização de todos os módulos
 * - Carregamento de dados
 * - Coordenação entre componentes
 * - Gerenciamento de estado global
 */

class Application {
    constructor() {
        this.companies = [];
        this.uiManager = null;
        this.chartsManager = null;
        this.isInitialized = false;
    }

    /**
     * INICIALIZAÇÃO PRINCIPAL
     */
    async initialize() {
        console.log('🚀 Iniciando B3 SmallCaps Intelligence Platform v2.0...');

        try {
            // Load data
            await this.loadData();

            // Initialize managers based on current page
            this.initializeManagers();

            // Mark as initialized
            this.isInitialized = true;

            console.log('✅ Aplicação inicializada com sucesso!');
            console.log(`📊 ${this.companies.length} empresas carregadas`);

        } catch (error) {
            console.error('❌ Erro na inicialização:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * CARREGAR DADOS
     */
    async loadData() {
        console.log('📥 Carregando dados das empresas...');

        // Check if data is available globally
        if (typeof COMPANIES_DATABASE !== 'undefined') {
            this.companies = COMPANIES_DATABASE;
            console.log('✅ Dados carregados do COMPANIES_DATABASE');
        } else if (typeof companiesData !== 'undefined') {
            this.companies = companiesData;
            console.log('✅ Dados carregados do companiesData');
        } else {
            console.warn('⚠️ Nenhum dado encontrado, usando array vazio');
            this.companies = [];
        }

        // Validate and enrich data
        this.validateData();
        this.enrichData();
    }

    /**
     * VALIDAR DADOS
     */
    validateData() {
        console.log('🔍 Validando dados...');

        // Remove companies with missing critical data
        const validCompanies = this.companies.filter(company => {
            return company.ticker && company.name && company.score != null;
        });

        if (validCompanies.length < this.companies.length) {
            console.warn(`⚠️ ${this.companies.length - validCompanies.length} empresas removidas por dados inválidos`);
            this.companies = validCompanies;
        }

        console.log(`✅ ${this.companies.length} empresas válidas`);
    }

    /**
     * ENRIQUECER DADOS
     */
    enrichData() {
        console.log('✨ Enriquecendo dados...');

        this.companies = this.companies.map(company => {
            // Ensure metrics object exists
            if (!company.metrics) {
                company.metrics = {};
            }

            // Ensure performance object exists
            if (!company.performance) {
                company.performance = {};
            }

            // Ensure projections object exists
            if (!company.projections) {
                company.projections = {
                    target1Y: company.targetPrice,
                    target3Y: company.targetPrice * 1.5,
                    target5Y: company.targetPrice * 2,
                    target10Y: company.targetPrice * 3
                };
            }

            // Calculate upside if missing
            if (company.upside == null && company.currentPrice && company.targetPrice) {
                company.upside = ((company.targetPrice - company.currentPrice) / company.currentPrice) * 100;
            }

            return company;
        });

        console.log('✅ Dados enriquecidos');
    }

    /**
     * INICIALIZAR GERENCIADORES
     */
    initializeManagers() {
        const currentPage = this.getCurrentPage();
        console.log(`📄 Página atual: ${currentPage}`);

        switch (currentPage) {
            case 'dashboard':
                this.initializeDashboard();
                break;
            case 'charts':
                this.initializeCharts();
                break;
            case 'landing':
                console.log('📱 Landing page - nenhuma inicialização necessária');
                break;
            default:
                console.log('📱 Página desconhecida');
        }
    }

    /**
     * IDENTIFICAR PÁGINA ATUAL
     */
    getCurrentPage() {
        const path = window.location.pathname;
        
        if (path.includes('dashboard.html') || document.getElementById('companies-table')) {
            return 'dashboard';
        } else if (path.includes('charts.html') || document.getElementById('charts-container')) {
            return 'charts';
        } else if (path.includes('index.html') || path === '/') {
            return 'landing';
        }
        
        return 'unknown';
    }

    /**
     * INICIALIZAR DASHBOARD
     */
    initializeDashboard() {
        console.log('📊 Inicializando Dashboard...');

        if (typeof UIManager !== 'undefined') {
            this.uiManager = new UIManager();
            this.uiManager.initialize(this.companies);

            // Expose globally
            window.uiManager = this.uiManager;
        } else {
            console.error('❌ UIManager não encontrado');
        }
    }

    /**
     * INICIALIZAR GRÁFICOS
     */
    initializeCharts() {
        console.log('📈 Inicializando Gráficos...');

        if (typeof ChartsManager !== 'undefined') {
            this.chartsManager = new ChartsManager();
            this.chartsManager.initialize(this.companies);

            // Expose globally
            window.chartsManager = this.chartsManager;
        } else {
            console.error('❌ ChartsManager não encontrado');
        }
    }

    /**
     * TRATAR ERRO DE INICIALIZAÇÃO
     */
    handleInitializationError(error) {
        const errorMessage = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(255, 69, 58, 0.1);
                border: 2px solid rgba(255, 69, 58, 0.5);
                border-radius: 12px;
                padding: 32px;
                max-width: 500px;
                text-align: center;
                z-index: 9999;
            ">
                <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
                <h2 style="color: #ff453a; margin-bottom: 12px;">Erro de Inicialização</h2>
                <p style="color: rgba(255,255,255,0.7); margin-bottom: 16px;">
                    Ocorreu um erro ao carregar a aplicação. Por favor, recarregue a página.
                </p>
                <button 
                    onclick="window.location.reload()" 
                    style="
                        background: #ff453a;
                        color: white;
                        border: none;
                        padding: 12px 24px;
                        border-radius: 8px;
                        font-weight: 600;
                        cursor: pointer;
                    "
                >
                    Recarregar Página
                </button>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', errorMessage);
    }

    /**
     * OBTER EMPRESAS
     */
    getCompanies() {
        return this.companies;
    }

    /**
     * OBTER EMPRESA POR TICKER
     */
    getCompanyByTicker(ticker) {
        return this.companies.find(c => c.ticker === ticker);
    }
}

/**
 * INICIALIZAÇÃO AUTOMÁTICA
 */
let app;

// Wait for DOM and data to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

function initializeApp() {
    // Small delay to ensure all scripts are loaded
    setTimeout(() => {
        app = new Application();
        app.initialize();

        // Expose globally
        window.app = app;
    }, 100);
}

/**
 * EXPORT FOR MODULES
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Application;
}

console.log('✅ app.js carregado');