const EventEngine = {
    storageKey: 'b3_smallcaps_events_v3',

    loadEvents() {
        const saved = localStorage.getItem(this.storageKey);
        return saved ? JSON.parse(saved) : [];
    },

    saveEvent(event) {
        const saved = localStorage.getItem(this.storageKey);
        const events = saved ? JSON.parse(saved) : [];
        
        const newEvent = {
            ...event,
            id: `evt_${Date.now()}`,
            timestamp: new Date().toISOString()
        };
        
        events.push(newEvent);
        localStorage.setItem(this.storageKey, JSON.stringify(events));
        
        return newEvent;
    },

    getAllActiveEffects() {
        const events = this.loadEvents();
        const effects = {};
        
        events.forEach(evt => {
            if (!effects[evt.driverId]) {
                effects[evt.driverId] = 0;
            }
            effects[evt.driverId] += parseFloat(evt.magnitude);
        });
        
        return effects;
    },

    clearEvents() {
        localStorage.removeItem(this.storageKey);
    }
};

if (typeof module !== 'undefined') module.exports = EventEngine;