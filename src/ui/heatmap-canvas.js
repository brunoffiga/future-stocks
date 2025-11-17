class HeatmapCanvas {
    constructor(containerId, data, onClickCallback) {
        this.container = document.getElementById(containerId);
        this.data = data;
        this.onClick = onClickCallback;
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.container.appendChild(this.canvas);

        this.cfg = {
            cellW: 90,
            cellH: 45,
            headerW: 160,
            headerH: 120,
            fontSize: 11,
            fontFamily: 'Inter, sans-serif',
            colors: {
                bg: '#0a0e27',
                text: '#ffffff',
                textMuted: '#a0aec0',
                grid: '#1a1f3a'
            }
        };

        this.canvas.addEventListener('mousemove', this.handleHover.bind(this));
        this.canvas.addEventListener('click', this.handleClick.bind(this));
        this.canvas.addEventListener('mouseleave', this.hideTooltip.bind(this));

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        if (!this.data || !this.data.companies) return;

        const cols = this.data.companies.length;
        const rows = this.data.drivers.length;

        this.width = this.cfg.headerW + (cols * this.cfg.cellW);
        this.height = this.cfg.headerH + (rows * this.cfg.cellH);

        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        
        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;
        
        this.ctx.scale(dpr, dpr);
        this.render();
    }

    getColor(score) {
        if (score <= -0.6) return '#b91c1c';
        if (score <= -0.2) return '#fb7185';
        if (score < 0.2)   return '#2d3748';
        if (score < 0.6)   return '#86efac';
        return '#059669';
    }

    render() {
        const ctx = this.ctx;
        ctx.fillStyle = this.cfg.colors.bg;
        ctx.fillRect(0, 0, this.width, this.height);

        this.data.cells.forEach(cell => {
            const colIdx = this.data.companies.findIndex(c => c.ticker === cell.company);
            const rowIdx = this.data.drivers.findIndex(d => d.id === cell.driver);

            if (colIdx === -1 || rowIdx === -1) return;

            const x = this.cfg.headerW + (colIdx * this.cfg.cellW);
            const y = this.cfg.headerH + (rowIdx * this.cfg.cellH);

            ctx.fillStyle = this.getColor(cell.exposure_score);
            ctx.fillRect(x + 1, y + 1, this.cfg.cellW - 2, this.cfg.cellH - 2);

            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.font = `bold 10px ${this.cfg.fontFamily}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(cell.exposure_score.toFixed(2), x + this.cfg.cellW/2, y + this.cfg.cellH/2);
        });

        ctx.fillStyle = this.cfg.colors.bg;
        ctx.fillRect(0, 0, this.width, this.cfg.headerH);
        ctx.fillRect(0, 0, this.cfg.headerW, this.height);

        ctx.save();
        this.data.companies.forEach((comp, i) => {
            const x = this.cfg.headerW + (i * this.cfg.cellW) + (this.cfg.cellW / 2);
            const y = this.cfg.headerH - 15;
            
            ctx.translate(x, y);
            ctx.rotate(-Math.PI / 4);
            ctx.fillStyle = this.cfg.colors.text;
            ctx.textAlign = 'left';
            ctx.font = `bold 12px ${this.cfg.fontFamily}`;
            ctx.fillText(comp.ticker, 0, 0);
            ctx.rotate(Math.PI / 4);
            ctx.translate(-x, -y);
        });
        ctx.restore();

        this.data.drivers.forEach((drv, i) => {
            const y = this.cfg.headerH + (i * this.cfg.cellH) + (this.cfg.cellH / 2);
            ctx.fillStyle = this.cfg.colors.textMuted;
            ctx.textAlign = 'right';
            ctx.font = `12px ${this.cfg.fontFamily}`;
            ctx.fillText(drv.name, this.cfg.headerW - 15, y);
        });
    }

    getHovered(x, y) {
        if (x < this.cfg.headerW || y < this.cfg.headerH) return null;
        
        const colIdx = Math.floor((x - this.cfg.headerW) / this.cfg.cellW);
        const rowIdx = Math.floor((y - this.cfg.headerH) / this.cfg.cellH);

        if (colIdx >= this.data.companies.length || rowIdx >= this.data.drivers.length) return null;

        const company = this.data.companies[colIdx];
        const driver = this.data.drivers[rowIdx];
        const cell = this.data.cells.find(c => c.company === company.ticker && c.driver === driver.id);

        return { company, driver, cell, x, y };
    }

    handleHover(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const hit = this.getHovered(x, y);

        if (hit && hit.cell) {
            this.canvas.style.cursor = 'pointer';
            this.showTooltip(hit, e.clientX, e.clientY);
        } else {
            this.canvas.style.cursor = 'default';
            this.hideTooltip();
        }
    }

    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const hit = this.getHovered(e.clientX - rect.left, e.clientY - rect.top);
        if (hit && hit.cell && this.onClick) {
            this.onClick(hit);
        }
    }

    showTooltip(hit, cx, cy) {
        const el = document.getElementById('heatmap-tooltip');
        if (!el) return;
        
        el.style.display = 'block';
        el.style.left = `${cx + 20}px`;
        el.style.top = `${cy + 20}px`;
        
        el.innerHTML = `
            <div class="tooltip-header">${hit.company.ticker} × ${hit.driver.name}</div>
            <div class="tooltip-row"><span>Score Exposição:</span> <b>${hit.cell.exposure_score.toFixed(2)}</b></div>
            <div class="tooltip-row"><span>Escala:</span> <span>${hit.cell.exposure_scale}</span></div>
            <div class="tooltip-row"><span>Horizonte:</span> <span>${hit.cell.horizon}</span></div>
            <div class="tooltip-row"><span>Confiança:</span> <span>${(hit.cell.confidence * 100).toFixed(0)}%</span></div>
            <div class="tooltip-reason">${hit.cell.reason}</div>
        `;
    }

    hideTooltip() {
        const el = document.getElementById('heatmap-tooltip');
        if (el) el.style.display = 'none';
    }
}