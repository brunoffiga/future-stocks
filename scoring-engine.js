class ScoringEngine {
    constructor() {
        this.weights = {
            quality: 0.25,
            value: 0.20,
            growth: 0.20,
            momentum: 0.15,
            dividend: 0.10,
            efficiency: 0.10
        };
    }

    calculateExposureScore(scale, movementZ = 1.0, params = {}) {
        const hedge = params.hedge_ratio || 0;
        const revWeight = params.revenue_weight || 0.5;
        const conf = params.confidence || 0.8;

        const w_company = (1 - hedge) * revWeight * conf;
        const raw = scale * movementZ;
        const score = Math.tanh(raw) * w_company;

        return Math.max(-1, Math.min(1, score));
    }

    calculateGlobalScore(company) {
        return { global: 75, dimensions: {} }; 
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScoringEngine;
}