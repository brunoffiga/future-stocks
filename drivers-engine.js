// ============================
// DRIVERS-ENGINE.JS - Motor de Gatilhos e Drivers
// B3 SmallCaps Intelligence Platform v2.0
// ============================

/**
 * MOTOR DE GATILHOS E DRIVERS
 * 
 * Gerencia os drivers macroeconômicos e específicos que afetam
 * empresas e setores da B3, permitindo análise de sensibilidade
 * e identificação de oportunidades baseadas em eventos.
 */

class DriversEngine {
    constructor() {
        this.companyDrivers = this.initializeCompanyDrivers();
        this.sectorDrivers = this.initializeSectorDrivers();
    }

    /**
     * DRIVERS ESPECÍFICOS POR EMPRESA
     */
    initializeCompanyDrivers() {
        return {
            'PLPL3': {
                name: 'Plano & Plano',
                sector: 'Construção Civil',
                drivers: ['taxa de juros (Selic)', 'vendas lançamentos', 'distratos', 'financiamento imobiliário'],
                meaning: 'Juros mais baixos + vendas altas = maior VGV e lucro',
                indicators: [
                    { name: 'Selic', impact: 'negative_if_up', horizon: 'Curto-Médio' },
                    { name: 'Crédito Imobiliário', impact: 'positive_if_up', horizon: 'Curto-Médio' }
                ]
            },
            'CURY3': {
                name: 'Cury Construtora',
                sector: 'Construção Civil',
                drivers: ['taxa de juros (Selic)', 'vendas lançamentos', 'distratos', 'financiamento imobiliário'],
                meaning: 'Juros mais baixos + vendas altas = maior VGV e lucro',
                indicators: [
                    { name: 'Selic', impact: 'negative_if_up', horizon: 'Curto-Médio' },
                    { name: 'VGV Lançamentos', impact: 'positive_if_up', horizon: 'Curto' }
                ]
            },
            'DIRR3': {
                name: 'Direcional',
                sector: 'Construção Civil',
                drivers: ['financiamento habitacional', 'incorporadoras', 'distratos', 'lançamentos'],
                meaning: 'Mudanças nos subsídios e crédito alteram velocidade de vendas',
                indicators: [
                    { name: 'MCMV/Crédito', impact: 'positive_if_up', horizon: 'Curto-Médio' },
                    { name: 'Distratos', impact: 'negative_if_up', horizon: 'Curto' }
                ]
            },
            'SUZB3': {
                name: 'Suzano',
                sector: 'Celulose',
                drivers: ['celulose (short-fibre)', 'câmbio', 'custo madeira', 'demanda papel tissue'],
                meaning: 'Preços de celulose e câmbio definem margens',
                indicators: [
                    { name: 'Preço Celulose (FOEX)', impact: 'positive_if_up', horizon: 'Longo' },
                    { name: 'USD/BRL', impact: 'positive_if_up', horizon: 'Curto-Médio' }
                ]
            },
            'WEGE3': {
                name: 'WEG',
                sector: 'Bens de Capital',
                drivers: ['ordem de fabricação', 'transição energética', 'exportações', 'dólar'],
                meaning: 'Crescimento global e eletrificação aumentam vendas',
                indicators: [
                    { name: 'CAPEX Global', impact: 'positive_if_up', horizon: 'Longo' },
                    { name: 'Eletrificação', impact: 'positive_if_up', horizon: 'Longo' }
                ]
            },
            'VALE3': {
                name: 'Vale',
                sector: 'Mineração',
                drivers: ['minério de ferro (Fe)', 'demanda China', 'frete', 'acidentes/vale-disponibilidade'],
                meaning: 'Preço do minério e demanda chinesa determinam receitas',
                indicators: [
                    { name: 'Preço Minério de Ferro', impact: 'positive_if_up', horizon: 'Longo' },
                    { name: 'PMI China', impact: 'positive_if_up', horizon: 'Curto-Médio' }
                ]
            },
            'PETR4': {
                name: 'Petrobras',
                sector: 'Petróleo & Gás',
                drivers: ['preço Brent', 'câmbio (USD/BRL)', 'produção/PO&G', 'política pública', 'royalties'],
                meaning: 'Petróleo + câmbio favorável aumentam receita; intervenção estatal é risco',
                indicators: [
                    { name: 'Brent', impact: 'positive_if_up', horizon: 'Curto-Médio' },
                    { name: 'USD/BRL', impact: 'positive_if_up', horizon: 'Curto' }
                ]
            },
            'ITUB4': {
                name: 'Itaú',
                sector: 'Bancos',
                drivers: ['spreads', 'inadimplência', 'taxa juros', 'crédito PJ/consumidor'],
                meaning: 'Juros e qualidade da carteira definem lucro bancário',
                indicators: [
                    { name: 'Spread Bancário', impact: 'positive_if_up', horizon: 'Curto-Médio' },
                    { name: 'Inadimplência', impact: 'negative_if_up', horizon: 'Curto' }
                ]
            },
            'MGLU3': {
                name: 'Magazine Luiza',
                sector: 'Varejo / E-commerce',
                drivers: ['GMV', 'margem bruta', 'logística', 'churn', 'vendas omnichannel'],
                meaning: 'Crescimento de vendas/market share = acelera lucro',
                indicators: [
                    { name: 'GMV', impact: 'positive_if_up', horizon: 'Curto-Médio' },
                    { name: 'Margem Bruta', impact: 'positive_if_up', horizon: 'Curto' }
                ]
            },
            'B3SA3': {
                name: 'B3',
                sector: 'Serviços Financeiros',
                drivers: ['volumes de negociação', 'juros', 'oferta de IPOs', 'volatilidade'],
                meaning: 'Mais volume = mais receita de clearing/negociação',
                indicators: [
                    { name: 'Volume Negociado', impact: 'positive_if_up', horizon: 'Curto-Médio' },
                    { name: 'IPOs', impact: 'positive_if_up', horizon: 'Curto' }
                ]
            }
        };
    }

    /**
     * DRIVERS MACRO POR SETOR
     */
    initializeSectorDrivers() {
        return {
            'Papel & Celulose': {
                driver: 'Preço da celulose (FOEX)',
                impacts: {
                    up: {
                        effect: 'POSITIVO',
                        description: 'Aumenta receita de exportadoras; melhora margem',
                        horizon: 'Curto/Médio'
                    },
                    down: {
                        effect: 'NEGATIVO',
                        description: 'Compressão de margens e guidance revisado para baixo',
                        horizon: 'Curto/Médio'
                    },
                    news: {
                        effect: 'VOLÁTIL/POSITIVO',
                        description: 'Relatório de tightness de oferta puxa expectativa e preço',
                        horizon: 'Curto'
                    },
                    event: {
                        effect: 'MATERIAL/POSITIVO',
                        description: 'Alta sustentada muda guidance, CAPEX e distribuição de caixa',
                        horizon: 'Médio/Longo'
                    }
                }
            },
            'Construção Civil': {
                driver: 'Selic / Crédito imobiliário / INCC',
                impacts: {
                    up: {
                        effect: 'NEGATIVO',
                        description: 'Encarece financiamento e reduz demanda',
                        horizon: 'Curto/Médio'
                    },
                    down: {
                        effect: 'POSITIVO',
                        description: 'Estimula lançamentos e vendas; INCC↓ melhora margens',
                        horizon: 'Curto/Médio'
                    },
                    news: {
                        effect: 'NEUTRO/NEGATIVO',
                        description: 'Notícia de aperto de crédito afeta sentiment imediatamente',
                        horizon: 'Curto'
                    },
                    event: {
                        effect: 'DIRETO',
                        description: 'Novos programas/linhas de crédito mudam VGV e execução',
                        horizon: 'Médio'
                    }
                }
            },
            'Petróleo & Gás': {
                driver: 'Brent / decisões OPEP+ / câmbio',
                impacts: {
                    up: {
                        effect: 'POSITIVO p/ produtoras',
                        description: 'Brent↑ aumenta receita; NEGATIVO p/ consumidores',
                        horizon: 'Curto/Médio'
                    },
                    down: {
                        effect: 'NEGATIVO p/ produtoras',
                        description: 'Brent↓ reduz receita; POSITIVO p/ setores consumidores',
                        horizon: 'Curto/Médio'
                    },
                    news: {
                        effect: 'VOLÁTIL',
                        description: 'Rumor de corte/expansão de oferta move preço e sentimento',
                        horizon: 'Curto'
                    },
                    event: {
                        effect: 'FORTE',
                        description: 'Corte/expansão efetivo altera receita e investimentos',
                        horizon: 'Curto/Médio'
                    }
                }
            },
            'Mineração / Siderurgia': {
                driver: 'Preço do minério / demanda China / frete',
                impacts: {
                    up: {
                        effect: 'POSITIVO',
                        description: 'Minério↑ e China demanda↑ — margens e volumes sobem',
                        horizon: 'Curto/Médio'
                    },
                    down: {
                        effect: 'NEGATIVO',
                        description: 'Minério↓ ou China desacelera — volumes e preços caem',
                        horizon: 'Curto/Médio'
                    },
                    news: {
                        effect: 'VOLÁTIL',
                        description: 'Dados PMI/estoques chineses geram movimentos rápidos',
                        horizon: 'Curto'
                    },
                    event: {
                        effect: 'MATERIAL',
                        description: 'Pacote de estímulos/excesso de oferta muda ciclos e guidance',
                        horizon: 'Médio'
                    }
                }
            },
            'Bens de Capital / Indústria': {
                driver: 'Ciclo de investimento (CAPEX) / backlog / PMI',
                impacts: {
                    up: {
                        effect: 'POSITIVO',
                        description: 'CAPEX↑ / backlog↑ — visibilidade e receita futura',
                        horizon: 'Médio/Longo'
                    },
                    down: {
                        effect: 'NEGATIVO',
                        description: 'CAPEX↓ / backlog reduzido — demanda cai',
                        horizon: 'Médio'
                    },
                    news: {
                        effect: 'POSITIVO/NEUTRO',
                        description: 'Anúncio de programas de investimento provoca re-rating',
                        horizon: 'Curto/Médio'
                    },
                    event: {
                        effect: 'TRANSFORMADOR',
                        description: 'Execução de programas amplia vendas por anos',
                        horizon: 'Longo'
                    }
                }
            },
            'Bancos': {
                driver: 'Selic / spread bancário / inadimplência / PDD',
                impacts: {
                    up: {
                        effect: 'POSITIVO',
                        description: 'Spread↑ e inadimplência↓ — lucro melhora',
                        horizon: 'Curto/Médio'
                    },
                    down: {
                        effect: 'NEGATIVO',
                        description: 'Inadimplência↑ ou spread comprimido — PDD sobe e lucro reduz',
                        horizon: 'Curto/Médio'
                    },
                    news: {
                        effect: 'VOLÁTIL',
                        description: 'Sinalizações do BC afetam provisões e pricing',
                        horizon: 'Curto'
                    },
                    event: {
                        effect: 'ESTRUTURAL',
                        description: 'Ciclo de juros sustentado altera modelo de lucro e valuation',
                        horizon: 'Médio'
                    }
                }
            },
            'Varejo / Consumo': {
                driver: 'Renda disponível / inflação / confiança do consumidor / GMV',
                impacts: {
                    up: {
                        effect: 'POSITIVO',
                        description: 'Renda↑ e confiança↑ — ticket e vendas sobem',
                        horizon: 'Curto/Médio'
                    },
                    down: {
                        effect: 'NEGATIVO',
                        description: 'Inflação↑ real/poder de compra↓ — promoções e compressão de margem',
                        horizon: 'Curto'
                    },
                    news: {
                        effect: 'REATIVO',
                        description: 'Relatórios de confiança/PIB alteram expectativa e estoque',
                        horizon: 'Curto'
                    },
                    event: {
                        effect: 'MATERIAL',
                        description: 'Mudança persistente no consumo (ex: recessão) impacta receitas',
                        horizon: 'Médio'
                    }
                }
            },
            'Serviços Financeiros / Bolsa': {
                driver: 'Volume negociado / volatilidade / IPOs',
                impacts: {
                    up: {
                        effect: 'POSITIVO',
                        description: 'Volumes↑ e volatilidade saudável — receitas transacionais sobem',
                        horizon: 'Curto/Médio'
                    },
                    down: {
                        effect: 'NEGATIVO',
                        description: 'Volumes↓ ou mercado quieto — receitas transacionais caem',
                        horizon: 'Curto'
                    },
                    news: {
                        effect: 'POSITIVO',
                        description: 'Aparecimento de grandes IPOs ou fusões aumenta volumes',
                        horizon: 'Curto'
                    },
                    event: {
                        effect: 'DIRETO',
                        description: 'Onda de IPOs / mercado ativo gera ganho de receita consistente',
                        horizon: 'Curto/Médio'
                    }
                }
            },
            'Energia Elétrica': {
                driver: 'Hidrologia (reservatórios), tarifas ANEEL, bandeiras',
                impacts: {
                    up: {
                        effect: 'POSITIVO',
                        description: 'Hidrologia favorável e tarifas reajustadas — menor custo térmico',
                        horizon: 'Curto/Médio'
                    },
                    down: {
                        effect: 'NEGATIVO',
                        description: 'Seca persistente (mais térmico) e tarifa limitada — custos sobem',
                        horizon: 'Curto/Médio'
                    },
                    news: {
                        effect: 'VOLÁTIL',
                        description: 'Relatório hídrico ou decisão de bandeiras muda percepção',
                        horizon: 'Curto'
                    },
                    event: {
                        effect: 'CRÍTICO',
                        description: 'Decisão tarifária ou seca prolongada altera lucro e preço',
                        horizon: 'Curto/Médio'
                    }
                }
            }
        };
    }

    /**
     * OBTER DRIVERS DE UMA EMPRESA
     */
    getCompanyDrivers(ticker) {
        return this.companyDrivers[ticker] || null;
    }

    /**
     * OBTER DRIVERS DE UM SETOR
     */
    getSectorDrivers(sector) {
        return this.sectorDrivers[sector] || null;
    }

    /**
     * OBTER TODAS AS EMPRESAS AFETADAS POR UM DRIVER
     */
    getCompaniesAffectedByDriver(driverName) {
        const affected = [];
        
        for (const [ticker, data] of Object.entries(this.companyDrivers)) {
            if (data.drivers.some(d => d.toLowerCase().includes(driverName.toLowerCase()))) {
                affected.push({
                    ticker,
                    name: data.name,
                    sector: data.sector
                });
            }
        }
        
        return affected;
    }

    /**
     * OBTER TODOS OS SETORES AFETADOS POR UM DRIVER MACRO
     */
    getSectorsAffectedByMacroDriver(driverName) {
        const affected = [];
        
        for (const [sector, data] of Object.entries(this.sectorDrivers)) {
            if (data.driver.toLowerCase().includes(driverName.toLowerCase())) {
                affected.push({
                    sector,
                    driver: data.driver,
                    impacts: data.impacts
                });
            }
        }
        
        return affected;
    }

    /**
     * AVALIAR IMPACTO DE UM EVENTO
     */
    evaluateEventImpact(sector, eventType, direction) {
        const sectorData = this.sectorDrivers[sector];
        if (!sectorData) return null;

        return {
            sector,
            driver: sectorData.driver,
            impact: sectorData.impacts[eventType] || null,
            direction: direction // 'up', 'down', 'news', 'event'
        };
    }

    /**
     * GERAR ALERT PARA EMPRESA
     */
    generateAlert(ticker, event) {
        const companyData = this.companyDrivers[ticker];
        if (!companyData) return null;

        const sectorData = this.sectorDrivers[companyData.sector];
        if (!sectorData) return null;

        return {
            ticker,
            company: companyData.name,
            sector: companyData.sector,
            event: event,
            impact: this.determineImpact(event, sectorData),
            recommendation: this.generateRecommendation(event, sectorData)
        };
    }

    /**
     * DETERMINAR IMPACTO
     */
    determineImpact(event, sectorData) {
        // Lógica simplificada - expandir conforme necessário
        if (event.includes('subiu') || event.includes('aumentou')) {
            return sectorData.impacts.up;
        } else if (event.includes('caiu') || event.includes('reduziu')) {
            return sectorData.impacts.down;
        } else if (event.includes('anunciou') || event.includes('notícia')) {
            return sectorData.impacts.news;
        } else {
            return sectorData.impacts.event;
        }
    }

    /**
     * GERAR RECOMENDAÇÃO
     */
    generateRecommendation(event, sectorData) {
        const impact = this.determineImpact(event, sectorData);
        
        if (impact.effect.includes('POSITIVO')) {
            return { action: 'BUY', urgency: impact.horizon };
        } else if (impact.effect.includes('NEGATIVO')) {
            return { action: 'SELL', urgency: impact.horizon };
        } else {
            return { action: 'HOLD', urgency: impact.horizon };
        }
    }

    /**
     * LISTAR TODOS OS DRIVERS ÚNICOS
     */
    getAllUniqueDrivers() {
        const drivers = new Set();
        
        for (const data of Object.values(this.companyDrivers)) {
            data.drivers.forEach(d => drivers.add(d));
        }
        
        return Array.from(drivers).sort();
    }

    /**
     * LISTAR TODOS OS SETORES
     */
    getAllSectors() {
        return Object.keys(this.sectorDrivers);
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DriversEngine;
}

console.log('✅ drivers-engine.js carregado');