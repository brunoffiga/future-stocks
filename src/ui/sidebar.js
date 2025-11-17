const SidebarManager = {
    init() {
        this.el = document.getElementById('analysis-sidebar');
        this.modal = document.getElementById('event-modal');
        
        document.getElementById('close-event-modal').onclick = () => this.closeModal();
        document.getElementById('btn-save-event').onclick = () => this.handleSaveEvent();
        document.getElementById('btn-create-event').onclick = () => this.openModal();
    },

    open(data, fullMatrix) {
        const { company, driver, cell } = data;
        
        const companyData = fullMatrix.companies.find(c => c.ticker === company.ticker) || {};
        const relatedCells = fullMatrix.cells.filter(c => c.company === company.ticker);

        let html = `
            <div class="sidebar-header">
                <div>
                    <h2 style="margin:0; color:white; font-size:24px;">${company.ticker}</h2>
                    <div style="color:#a0aec0; font-size:14px;">${companyData.name}</div>
                </div>
                <button onclick="SidebarManager.close()" style="background:none; border:none; color:white; font-size:24px; cursor:pointer;">✕</button>
            </div>

            <div class="sidebar-section">
                <h4>Driver Selecionado</h4>
                <div style="background: rgba(255,255,255,0.05); padding: 16px; border-radius: 8px; border-left: 4px solid ${this.getScoreColor(cell.exposure_score)}">
                    <div style="font-weight:bold; font-size:16px; margin-bottom:4px;">${driver.name}</div>
                    <div style="font-size:24px; font-weight:800; margin-bottom:8px;">${cell.exposure_score.toFixed(2)}</div>
                    <div style="font-size:13px; color:#cbd5e0;">"${cell.reason}"</div>
                </div>
            </div>

            <div class="sidebar-section">
                <h4>Matriz de Drivers (${relatedCells.length})</h4>
                <div style="display:flex; flex-direction:column; gap:8px;">
                    ${relatedCells.map(c => {
                        const dName = fullMatrix.drivers.find(d => d.id === c.driver).name;
                        return `
                        <div class="driver-list-item" style="border-left-color: ${this.getScoreColor(c.exposure_score)}">
                            <span style="font-size:13px;">${dName}</span>
                            <span class="driver-score-pill" style="background:${this.getScoreColor(c.exposure_score)}33; color:${this.getScoreColor(c.exposure_score)}">
                                ${c.exposure_score.toFixed(2)}
                            </span>
                        </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <div class="sidebar-section">
                <h4>Recomendações</h4>
                <div class="action-checklist">
                    <div class="checklist-item">
                        <span style="color:${cell.exposure_score > 0.5 ? '#48bb78' : '#718096'}">●</span>
                        <span>Monitorar volatilidade do ${driver.name}</span>
                    </div>
                    <div class="checklist-item">
                        <span style="color:${Math.abs(cell.exposure_score) > 0.7 ? '#f56565' : '#718096'}">●</span>
                        <span>Revisar hedge se impacto > 0.7</span>
                    </div>
                </div>
            </div>

            <button class="btn-primary full-width" onclick="SidebarManager.openModal('${driver.id}')">
                Simular Evento neste Driver
            </button>
        `;

        this.el.innerHTML = html;
        this.el.classList.add('open');
    },

    close() {
        this.el.classList.remove('open');
    },

    openModal(preSelectedDriver = null) {
        this.modal.style.display = 'flex';
        if (preSelectedDriver) {
            document.getElementById('evt-driver').value = preSelectedDriver;
        }
    },

    closeModal() {
        this.modal.style.display = 'none';
    },

    handleSaveEvent() {
        const title = document.getElementById('evt-title').value;
        const driverId = document.getElementById('evt-driver').value;
        const magnitude = document.getElementById('evt-direction').value;
        const notes = document.getElementById('evt-notes').value;

        if (!title || !driverId) {
            alert('Preencha título e driver.');
            return;
        }

        const event = {
            title,
            driverId,
            magnitude: parseFloat(magnitude),
            notes
        };

        EventEngine.saveEvent(event);
        this.closeModal();
        
        // Dispara evento global para atualizar heatmap
        window.dispatchEvent(new CustomEvent('heatmap-data-update'));
    },

    getScoreColor(s) {
        if (s <= -0.6) return '#e53e3e';
        if (s <= -0.2) return '#fc8181';
        if (s < 0.2) return '#a0aec0';
        if (s < 0.6) return '#68d391';
        return '#38a169';
    }
};