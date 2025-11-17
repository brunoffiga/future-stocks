const fs = require('fs');

// Mock Data para geração standalone
const MOCK_COMPANIES = [
    { ticker: 'PLPL3', name: 'Plano & Plano', sector: 'Construção Civil', marketCap: 3.4e9 },
    { ticker: 'CURY3', name: 'Cury', sector: 'Construção Civil', marketCap: 5.6e9 },
    { ticker: 'PETR4', name: 'Petrobras', sector: 'Petróleo e Gás', marketCap: 425e9 },
    { ticker: 'VALE3', name: 'Vale', sector: 'Mineração', marketCap: 285e9 },
    { ticker: 'WEGE3', name: 'WEG', sector: 'Bens de Capital', marketCap: 150e9 },
    { ticker: 'ITUB4', name: 'Itaú Unibanco', sector: 'Bancos', marketCap: 315e9 },
    { ticker: 'SUZB3', name: 'Suzano', sector: 'Papel e Celulose', marketCap: 65e9 },
    { ticker: 'MGLU3', name: 'Magazine Luiza', sector: 'Varejo', marketCap: 28e9 }
];

const DRIVERS = [
    { id: 'Selic', name: 'Taxa Selic', type: 'macro' },
    { id: 'Brent', name: 'Petróleo Brent', type: 'commodity' },
    { id: 'USD_BRL', name: 'Câmbio USD/BRL', type: 'macro' },
    { id: 'FOEX_celulose', name: 'Celulose (FOEX)', type: 'commodity' },
    { id: 'Iron_Ore', name: 'Minério de Ferro', type: 'commodity' },
    { id: 'GDP_Growth', name: 'PIB Brasil', type: 'macro' },
    { id: 'Inflation', name: 'IPCA', type: 'macro' }
];

function calculateInitialScore(scale, weight) {
    const raw = scale * 1.0;
    return Math.max(-1, Math.min(1, Math.tanh(raw) * weight));
}

const matrix = {
    generated_at: new Date().toISOString(),
    companies: MOCK_COMPANIES,
    drivers: DRIVERS,
    cells: []
};

MOCK_COMPANIES.forEach(comp => {
    DRIVERS.forEach(driver => {
        let scale = 0;
        let weight = 0.5;
        let reason = "Impacto neutro ou indireto.";
        let horizon = "medio";

        if (driver.id === 'Selic') {
            if (comp.sector === 'Construção Civil' || comp.sector === 'Varejo') {
                scale = -2.5;
                weight = 0.9;
                reason = "Juros altos encarecem crédito e reduzem demanda.";
                horizon = "curto";
            } else if (comp.sector === 'Bancos') {
                scale = 1.5;
                weight = 0.7;
                reason = "Spreads maiores favorecem margem financeira.";
            }
        }

        if (driver.id === 'Brent' && comp.sector === 'Petróleo e Gás') {
            scale = 3.0;
            weight = 1.0;
            reason = "Receita diretamente atrelada à cotação internacional.";
        }

        if (driver.id === 'Iron_Ore' && comp.sector === 'Mineração') {
            scale = 3.0;
            weight = 1.0;
            reason = "Principal produto de exportação.";
        }

        if (driver.id === 'FOEX_celulose' && comp.sector === 'Papel e Celulose') {
            scale = 3.0;
            weight = 1.0;
            reason = "Preço da commodity define margem EBITDA.";
        }

        if (driver.id === 'USD_BRL') {
            if (['Mineração', 'Petróleo e Gás', 'Papel e Celulose', 'Bens de Capital'].includes(comp.sector)) {
                scale = 2.0;
                weight = 0.8;
                reason = "Receita dolarizada (exportação).";
            } else if (comp.sector === 'Varejo') {
                scale = -1.0;
                reason = "Custo de produtos importados aumenta.";
            }
        }

        if (scale !== 0) {
            matrix.cells.push({
                company: comp.ticker,
                driver: driver.id,
                exposure_scale: scale,
                exposure_score: calculateInitialScore(scale, weight),
                hedge_ratio: 0,
                revenue_weight: weight,
                confidence: 0.85,
                horizon: horizon,
                reason: reason
            });
        }
    });
});

if (!fs.existsSync('./data')) {
    fs.mkdirSync('./data');
}

fs.writeFileSync('./data/heatmap_matrix.json', JSON.stringify(matrix, null, 2));
console.log(`Heatmap matrix generated with ${matrix.cells.length} cells.`);