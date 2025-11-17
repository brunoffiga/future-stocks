document.addEventListener('DOMContentLoaded', async () => {
    SidebarManager.init();
    
    const loading = document.createElement('div');
    loading.id = 'heatmap-loading';
    loading.innerText = 'Inicializando Matriz de Sensibilidade...';
    loading.style.cssText = 'color: white; padding: 40px; text-align: center; font-family: sans-serif;';
    
    const container = document.getElementById('heatmap-container');
    container.innerHTML = '';
    container.appendChild(loading);

    let matrixData = null;

    try {
        const resp = await fetch('data/heatmap_matrix.json');
        if (!resp.ok) {
            throw new Error(`HTTP error! status: ${resp.status}`);
        }
        const text = await resp.text();
        if (text.trim().startsWith('<')) {
            throw new Error('Invalid JSON: Server returned HTML');
        }
        matrixData = JSON.parse(text);
    } catch (e) {
        console.warn('⚠️ Falha ao carregar JSON externo. Usando gerador de dados in-memory para fallback.', e);
        matrixData = generateFallbackMatrix();
    }

    if (document.getElementById('heatmap-loading')) {
        document.getElementById('heatmap-loading').remove();
    }

    const driverSelect = document.getElementById('evt-driver');
    if (driverSelect) {
        driverSelect.innerHTML = '';
        matrixData.drivers.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d.id;
            opt.innerText = d.name;
            driverSelect.appendChild(opt);
        });
    }

    const sectorSelect = document.getElementById('heatmap-sector-filter');
    if (sectorSelect) {
        const sectors = [...new Set(matrixData.companies.map(c => c.sector))].filter(Boolean).sort();
        sectors.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s;
            opt.innerText = s;
            sectorSelect.appendChild(opt);
        });
    }

    const scoring = new ScoringEngine();

    const recalculateScores = () => {
        const activeEffects = EventEngine.getAllActiveEffects();
        
        matrixData.cells.forEach(cell => {
            let movementZ = 1.0; 
            
            if (activeEffects[cell.driver]) {
                movementZ += activeEffects[cell.driver];
            }

            cell.exposure_score = scoring.calculateExposureScore(
                cell.exposure_scale,
                movementZ,
                {
                    hedge_ratio: cell.hedge_ratio,
                    revenue_weight: cell.revenue_weight,
                    confidence: cell.confidence
                }
            );
        });
    };

    recalculateScores();

    const heatmap = new HeatmapCanvas('heatmap-container', matrixData, (hit) => {
        SidebarManager.open(hit, matrixData);
    });

    window.addEventListener('heatmap-data-update', () => {
        recalculateScores();
        heatmap.render();
    });

    if (sectorSelect) {
        sectorSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            if (val === 'all') {
                heatmap.data.companies = matrixData.companies;
            } else {
                heatmap.data.companies = matrixData.companies.filter(c => c.sector === val);
            }
            heatmap.resize();
        });
    }
});

function generateFallbackMatrix() {
    const companies = (typeof COMPANIES_DATABASE !== 'undefined') ? COMPANIES_DATABASE : [];
    
    const drivers = [
        { id: 'Selic', name: 'Taxa Selic', type: 'macro' },
        { id: 'Brent', name: 'Petróleo Brent', type: 'commodity' },
        { id: 'USD_BRL', name: 'Câmbio USD/BRL', type: 'macro' },
        { id: 'FOEX_celulose', name: 'Celulose (FOEX)', type: 'commodity' },
        { id: 'Iron_Ore', name: 'Minério de Ferro', type: 'commodity' },
        { id: 'GDP_Growth', name: 'PIB Brasil', type: 'macro' },
        { id: 'Inflation', name: 'IPCA / Inflação', type: 'macro' }
    ];

    const matrix = {
        generated_at: new Date().toISOString(),
        companies: [],
        drivers: drivers,
        cells: []
    };

    companies.forEach(comp => {
        matrix.companies.push({
            ticker: comp.ticker,
            name: comp.name,
            sector: comp.sector,
            marketCap: comp.marketCap || 0
        });

        drivers.forEach(driver => {
            let scale = 0;
            let weight = 0.5;
            let reason = "Impacto indireto ou neutro.";
            let horizon = "medio";
            let conf = 0.7;

            const sector = comp.sector || '';
            const subsector = comp.subsector || '';

            if (driver.id === 'Selic') {
                if (sector.includes('Construção') || sector.includes('Varejo') || subsector.includes('Varejo')) {
                    scale = -2.5;
                    weight = 0.9;
                    reason = "Juros altos encarecem crédito e desestimulam consumo/financiamento.";
                    horizon = "curto";
                    conf = 0.9;
                } else if (sector.includes('Banco') || sector.includes('Segur')) {
                    scale = 1.5;
                    weight = 0.7;
                    reason = "Spreads maiores e rendimento de float beneficiam margem financeira.";
                    conf = 0.85;
                } else if (sector.includes('Energia') || sector.includes('Saneamento')) {
                    scale = -1.0; 
                    weight = 0.6;
                    reason = "Custo de dívida atrelado ao CDI pressiona lucro líquido.";
                }
            }

            if (driver.id === 'Brent') {
                if (sector.includes('Petróleo')) {
                    scale = 3.0;
                    weight = 1.0;
                    reason = "Receita e caixa diretamente correlacionados à commodity.";
                    horizon = "imediato";
                    conf = 0.95;
                } else if (sector.includes('Aviação') || sector.includes('Transporte')) {
                    scale = -2.5;
                    weight = 0.9;
                    reason = "Combustível é o principal custo operacional.";
                }
            }

            if (driver.id === 'Iron_Ore' && (sector.includes('Mineração') || sector.includes('Siderurgia'))) {
                scale = 3.0;
                weight = 1.0;
                reason = "Preço do minério dita a receita de exportação.";
                horizon = "imediato";
                conf = 0.95;
            }

            if (driver.id === 'FOEX_celulose' && (sector.includes('Papel') || comp.ticker === 'SUZB3')) {
                scale = 3.0;
                weight = 1.0;
                reason = "Receita 100% exposta ao preço global da celulose.";
                horizon = "imediato";
                conf = 0.95;
            }

            if (driver.id === 'USD_BRL') {
                if (['Mineração', 'Petróleo e Gás', 'Papel e Celulose', 'Bens de Capital', 'Alimentos'].some(s => sector.includes(s))) {
                    scale = 2.0;
                    weight = 0.8;
                    reason = "Receita dolarizada (exportadora) favorecida por dólar alto.";
                    conf = 0.9;
                } else if (sector.includes('Varejo') || sector.includes('Saúde') || sector.includes('Aviação')) {
                    scale = -1.5;
                    weight = 0.7;
                    reason = "Custos e insumos importados pressionam margens com dólar alto.";
                }
            }

            if (driver.id === 'GDP_Growth') {
                 if (sector.includes('Varejo') || sector.includes('Bancos') || sector.includes('Transporte')) {
                    scale = 2.0;
                    weight = 0.8;
                    reason = "Alta correlação com atividade econômica doméstica.";
                 }
            }

            if (driver.id === 'Inflation') {
                if (sector.includes('Energia') || sector.includes('Saneamento') || sector.includes('Telecom')) {
                    scale = 1.0;
                    weight = 0.6;
                    reason = "Contratos de receita indexados à inflação (IGP-M/IPCA).";
                    horizon = "longo";
                } else if (sector.includes('Varejo') || sector.includes('Construção')) {
                    scale = -1.5;
                    reason = "Perda de poder de compra e aumento de custos de insumos.";
                }
            }

            if (scale !== 0) {
                const raw = scale; 
                const w_company = weight * conf;
                const score = Math.tanh(raw) * w_company;

                matrix.cells.push({
                    company: comp.ticker,
                    driver: driver.id,
                    exposure_scale: scale,
                    exposure_score: Math.max(-1, Math.min(1, score)),
                    hedge_ratio: 0,
                    revenue_weight: weight,
                    confidence: conf,
                    horizon: horizon,
                    reason: reason
                });
            }
        });
    });

    return matrix;
}