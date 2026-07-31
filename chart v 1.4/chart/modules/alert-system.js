/**
 * Alert System Module
 * TradingView-style price alerts with visual lines, notifications, and sounds
 */

function injectAlertSystemStyles() {
    if (document.getElementById('alert-system-styles')) return;
    const style = document.createElement('style');
    style.id = 'alert-system-styles';
    style.textContent = `
.alert-settings-popup.overlay-settings-popup,
.alert-settings-popup {
    display: flex;
    position: fixed;
    inset: 0;
    z-index: 100050;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(4px);
    font-family: 'Exo 2', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
.alert-settings-content.overlay-settings-content,
.alert-settings-content {
    width: min(400px, 94vw);
    max-height: 85vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    border-radius: 10px;
    background: #0d0f18;
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);
    font-family: inherit;
    color: #d1d5db;
}
.alert-settings-content .overlay-settings-header {
    padding: 14px 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    background: #0d0f18;
}
.alert-settings-content .overlay-settings-title {
    font-size: 15px;
    font-weight: 600;
    color: #e8eaef;
    font-family: inherit;
}
.alert-settings-content .overlay-settings-close {
    background: transparent;
    border: none;
    color: #9ca3af;
    cursor: default;
    padding: 6px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.alert-settings-content .overlay-settings-close:hover {
    color: #f3f4f6;
    background: rgba(255, 255, 255, 0.06);
}
.alert-settings-content .overlay-settings-close svg {
    width: 16px;
    height: 16px;
    display: block;
}
.alert-settings-body {
    padding: 14px 18px 10px;
    overflow-y: auto;
    font-size: 13px;
    font-family: inherit;
}
.alert-field {
    margin-bottom: 12px;
}
.alert-field label {
    display: block;
    margin-bottom: 6px;
    font-size: 12px;
    font-weight: 500;
    color: #9ca3af;
    letter-spacing: 0.01em;
    text-transform: none;
    font-family: inherit;
}
.alert-input,
.alert-select {
    width: 100%;
    box-sizing: border-box;
    padding: 8px 10px;
    background: rgba(0, 0, 0, 0.35);
    color: #e8eaef;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.12s ease, box-shadow 0.12s ease;
}
.alert-input:focus,
.alert-select:focus {
    border-color: rgba(74, 106, 255, 0.65);
    box-shadow: 0 0 0 1px rgba(74, 106, 255, 0.25);
}
.alert-input[readonly] {
    opacity: 0.72;
    cursor: default;
}
.alert-input::placeholder { color: #6b7280; }
.alert-color-picker {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}
.alert-color-picker input[type="color"] {
    width: 34px;
    height: 34px;
    padding: 0;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 6px;
    cursor: default;
    background: transparent;
}
.alert-color-presets { display: flex; gap: 6px; flex-wrap: wrap; }
.alert-color-preset {
    width: 22px;
    height: 22px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 4px;
    cursor: default;
    padding: 0;
}
.alert-color-preset:hover,
.alert-color-preset.is-active {
    border-color: rgba(255, 255, 255, 0.55);
    transform: scale(1.06);
}
.alert-checkboxes {
    display: flex;
    gap: 18px;
    flex-wrap: wrap;
    margin-top: 4px;
}
.alert-checkbox-label {
    display: inline-flex !important;
    align-items: center;
    gap: 8px;
    font-size: 13px !important;
    color: #d1d5db !important;
    text-transform: none !important;
    font-family: inherit !important;
    cursor: default;
}
.alert-checkbox-label input[type="checkbox"] {
    width: 15px;
    height: 15px;
    accent-color: #4a6aff;
    margin: 0;
}
.alert-settings-content .overlay-settings-footer {
    padding: 12px 18px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.alert-settings-content .overlay-btn-cancel,
.alert-settings-content .overlay-btn-ok {
    padding: 8px 14px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    cursor: default;
    border: none;
    font-family: inherit;
}
.alert-settings-content .overlay-btn-cancel {
    background: rgba(255, 255, 255, 0.08);
    color: #d1d5db;
}
.alert-settings-content .overlay-btn-cancel:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #f3f4f6;
}
.alert-settings-content .overlay-btn-ok {
    background: rgba(74, 106, 255, 0.45);
    color: #fff;
}
.alert-settings-content .overlay-btn-ok:hover {
    background: rgba(74, 106, 255, 0.62);
}
body.light-mode .alert-settings-content {
    background: #ffffff;
    border-color: #d7dde8;
    color: #111827;
}
body.light-mode .alert-settings-content .overlay-settings-header {
    background: #ffffff;
    border-bottom-color: #d7dde8;
}
body.light-mode .alert-settings-content .overlay-settings-title { color: #111827; }
body.light-mode .alert-field label { color: #64748b; }
body.light-mode .alert-input,
body.light-mode .alert-select {
    background: #f8fafc;
    color: #111827;
    border-color: #d7dde8;
}
body.light-mode .alert-checkbox-label { color: #334155 !important; }
.alert-context-menu {
    position: fixed;
    min-width: 180px;
    padding: 4px 0 6px;
    background: #0A0C14;
    border: 1px solid rgba(140, 160, 255, 0.12);
    border-radius: 4px;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.75);
    z-index: 100001;
    font-family: 'Exo 2', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 12px;
    overflow: hidden;
}
.alert-context-menu::before {
    content: '';
    display: block;
    height: 2px;
    margin: 0 0 4px;
    background: linear-gradient(90deg, #2643F7, #4A6AFF, #2643F7);
}
.alert-context-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 12px;
    color: rgba(255, 255, 255, 0.92);
    cursor: default;
}
.alert-context-item:hover {
    background: rgba(41, 98, 255, 0.12);
    color: #fff;
}
.alert-notification {
    position: fixed;
    top: 20px;
    right: 70px;
    max-width: 320px;
    background: #0f1119;
    border: 1px solid rgba(140, 160, 255, 0.12);
    border-left: 3px solid #f59e0b;
    border-radius: 4px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.55);
    z-index: 100003;
    opacity: 0;
    transform: translateX(12px);
    transition: all 0.25s ease;
    box-sizing: border-box;
    font-family: 'Exo 2', sans-serif;
}
.alert-notification.show { opacity: 1; transform: translateX(0); }
.alert-notification-header {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 10px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.alert-notification-icon { font-size: 14px; }
.alert-notification-symbol { flex: 1; font-weight: 600; color: #fff; font-size: 11px; }
.alert-notification-close {
    width: 22px; height: 22px; border: none; background: transparent;
    color: #9aa1b5; font-size: 16px; cursor: default;
}
.alert-notification-body { padding: 8px 10px 10px; }
.alert-notification-message { font-size: 12px; color: #d1d4dc; margin-bottom: 6px; }
.alert-notification-price { font-size: 11px; color: #9aa1b5; }
.alert-notification-price span:last-child { color: #f59e0b; font-weight: 600; }
`;
    document.head.appendChild(style);
}

class AlertSystem {
    constructor(chart) {
        this.chart = chart;
        this.alerts = [];
        this.storageKey = 'chart_alerts';
        this.isVisible = false;
        this.alertSound = null;
        this.checkInterval = null;
        this.lastPrices = {}; // Track last prices for crossing detection
        
        // Alert conditions
        this.conditions = {
            CROSSING: 'crossing',
            CROSSING_UP: 'crossing_up',
            CROSSING_DOWN: 'crossing_down',
            GREATER_THAN: 'greater_than',
            LESS_THAN: 'less_than',
            ENTERING_CHANNEL: 'entering_channel',
            EXITING_CHANNEL: 'exiting_channel'
        };
        
        // Alert expiration options
        this.expirations = {
            ONCE: 'once',
            EVERY_TIME: 'every_time',
            ONCE_PER_BAR: 'once_per_bar'
        };
        
        this.init();
    }
    
    init() {
        console.log('🔔 Initializing Alert System...');

        injectAlertSystemStyles();
        this.loadAlerts();
        this.setupUI();
        this.setupEventListeners();
        this.startAlertChecker();
        this.initAlertSound();
        
        console.log('✅ Alert System initialized with', this.alerts.length, 'alerts');
    }
    
    /**
     * Initialize alert sound
     */
    initAlertSound() {
        // Create audio context for alert sounds
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Audio context not available');
        }
    }
    
    /**
     * Play alert sound
     */
    playAlertSound(type = 'default') {
        if (!this.audioContext) return;
        
        try {
            // Resume audio context if suspended
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Different sounds for different alert types
            switch (type) {
                case 'crossing_up':
                    oscillator.frequency.setValueAtTime(880, this.audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(1100, this.audioContext.currentTime + 0.1);
                    break;
                case 'crossing_down':
                    oscillator.frequency.setValueAtTime(660, this.audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime + 0.1);
                    break;
                default:
                    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            }
            
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.3);
        } catch (e) {
            console.warn('Could not play alert sound:', e);
        }
    }
    
    /**
     * Setup UI elements
     */
    setupUI() {
        this.iconBtn = document.getElementById('alertsIconBtn');
        this.panel = document.getElementById('alertsContent');
        this.alertsList = document.getElementById('alertsList');
        this.alertBadge = document.getElementById('alertsBadge');
        
        // Create alert lines container if not exists
        if (!this.chart.svg.select('#alertLinesGroup').node()) {
            this.chart.svg.append('g')
                .attr('id', 'alertLinesGroup')
                .attr('class', 'alert-lines-group')
                .style('pointer-events', 'all');
        } else {
            // Ensure pointer-events is enabled
            this.chart.svg.select('#alertLinesGroup')
                .style('pointer-events', 'all');
        }
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Icon button click
        if (this.iconBtn) {
            this.iconBtn.addEventListener('click', () => {
                this.togglePanel();
            });
        }
        
        // Add alert button
        const addAlertBtn = document.getElementById('addAlertBtn');
        if (addAlertBtn) {
            addAlertBtn.addEventListener('click', () => {
                this.showCreateAlertModal();
            });
        }
        
        // Close panel button
        const closeBtn = document.getElementById('closeAlertsPanel');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hidePanel();
            });
        }
        
        // Listen for chart context menu events
        document.addEventListener('chartContextMenu', (e) => {
            if (e.detail && e.detail.price) {
                this.addContextMenuOption(e.detail);
            }
        });
    }
    
    /**
     * Toggle panel visibility
     */
    togglePanel() {
        if (this.isVisible) {
            this.hidePanel();
        } else {
            this.showPanel();
        }
    }
    
    /**
     * Show alerts panel
     */
    showPanel() {
        const unifiedPanel = document.getElementById('unifiedRightPanel');
        const panelTitle = document.getElementById('unifiedPanelTitle');
        
        // Hide all content panels
        document.querySelectorAll('.unified-panel-content').forEach(c => {
            c.classList.remove('active');
        });
        
        // Remove active from all sidebar buttons
        document.querySelectorAll('.right-sidebar-icon-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Show alerts content
        if (this.panel) {
            this.panel.classList.add('active');
        }
        
        // Show unified panel
        if (unifiedPanel) {
            unifiedPanel.classList.add('visible');
        }
        
        // Update title
        if (panelTitle) {
            panelTitle.textContent = 'Alerts';
        }
        
        // Mark button as active
        if (this.iconBtn) {
            this.iconBtn.classList.add('active');
        }
        
        this.isVisible = true;
        this.refreshAlertsList();
    }
    
    /**
     * Hide alerts panel
     */
    hidePanel() {
        const unifiedPanel = document.getElementById('unifiedRightPanel');
        
        if (this.panel) {
            this.panel.classList.remove('active');
        }
        
        if (unifiedPanel) {
            unifiedPanel.classList.remove('visible');
        }
        
        if (this.iconBtn) {
            this.iconBtn.classList.remove('active');
        }
        
        this.isVisible = false;
    }
    
    /**
     * Create a new alert
     */
    createAlert(options) {
        const alert = {
            id: 'alert_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            symbol: options.symbol || this.getSymbolName(),
            price: parseFloat(options.price),
            condition: options.condition || this.conditions.CROSSING,
            message: options.message || `Price ${options.condition || 'crossing'} ${options.price}`,
            expiration: options.expiration || this.expirations.EVERY_TIME,
            active: true,
            triggered: false,
            triggeredCount: 0,
            lastTriggeredBar: null,
            color: options.color || '#ff9800',
            lineStyle: options.lineStyle || 'dashed',
            showPopup: options.showPopup !== false,
            playSound: options.playSound !== false,
            createdAt: Date.now(),
            upperPrice: options.upperPrice || null,
            lowerPrice: options.lowerPrice || null
        };
        
        this.alerts.push(alert);
        this.saveAlerts();
        this.renderAlertLines();
        this.refreshAlertsList();
        this.updateBadge();
        
        if (this.chart && typeof this.chart.showNotification === 'function') {
            this.chart.showNotification(`Alert created at ${this.formatPrice(alert.price)} ✓`);
        }
        
        console.log('🔔 Alert created:', alert);
        return alert;
    }
    
    /**
     * Get current symbol name
     */
    getSymbolName() {
        const ch = this.chart;
        if (!ch) return 'SYMBOL';

        const sym = ch.currentSymbol;
        if (sym != null && String(sym).trim()) {
            return String(sym).trim();
        }

        const fileId = ch.currentFileId;
        if (fileId != null && fileId !== '') {
            const raw = String(fileId);
            if (raw.includes('_')) {
                const tail = raw.split('_').pop();
                if (tail) return tail;
            }
            if (!/^\d+$/.test(raw)) return raw;
        }

        try {
            const el = document.getElementById('ohlcSymbol')
                || document.querySelector('[id^="ohlcSymbol"]');
            if (el && el.textContent && el.textContent.trim()) {
                return el.textContent.trim();
            }
        } catch (_) {}

        return 'SYMBOL';
    }
    
    /**
     * Update an existing alert
     */
    updateAlert(alertId, updates) {
        const alert = this.alerts.find(a => a.id === alertId);
        if (alert) {
            Object.assign(alert, updates);
            this.saveAlerts();
            this.renderAlertLines();
            this.refreshAlertsList();
            console.log('🔔 Alert updated:', alert);
        }
    }
    
    /**
     * Delete an alert
     */
    deleteAlert(alertId) {
        const index = this.alerts.findIndex(a => a.id === alertId);
        if (index > -1) {
            this.alerts.splice(index, 1);
            this.saveAlerts();
            this.renderAlertLines();
            this.refreshAlertsList();
            this.updateBadge();
            
            if (this.chart && typeof this.chart.showNotification === 'function') {
                this.chart.showNotification('Alert deleted');
            }
        }
    }
    
    /**
     * Toggle alert active state
     */
    toggleAlert(alertId) {
        const alert = this.alerts.find(a => a.id === alertId);
        if (alert) {
            alert.active = !alert.active;
            this.saveAlerts();
            this.renderAlertLines();
            this.refreshAlertsList();
            this.updateBadge();
        }
    }
    
    /**
     * Check all alerts against current price
     */
    checkAlerts() {
        if (!this.chart || !this.chart.data || this.chart.data.length === 0) return;
        
        const currentBar = this.chart.data[this.chart.data.length - 1];
        const currentPrice = currentBar.c;
        const symbol = this.getSymbolName();
        
        // Get last price for crossing detection
        const lastPrice = this.lastPrices[symbol] || currentPrice;
        
        this.alerts.forEach(alert => {
            if (!alert.active) return;
            
            let triggered = false;
            let triggerType = null;
            
            switch (alert.condition) {
                case this.conditions.CROSSING:
                    if ((lastPrice < alert.price && currentPrice >= alert.price) ||
                        (lastPrice > alert.price && currentPrice <= alert.price)) {
                        triggered = true;
                        triggerType = currentPrice > lastPrice ? 'crossing_up' : 'crossing_down';
                    }
                    break;
                    
                case this.conditions.CROSSING_UP:
                    if (lastPrice < alert.price && currentPrice >= alert.price) {
                        triggered = true;
                        triggerType = 'crossing_up';
                    }
                    break;
                    
                case this.conditions.CROSSING_DOWN:
                    if (lastPrice > alert.price && currentPrice <= alert.price) {
                        triggered = true;
                        triggerType = 'crossing_down';
                    }
                    break;
                    
                case this.conditions.GREATER_THAN:
                    if (currentPrice > alert.price && lastPrice <= alert.price) {
                        triggered = true;
                        triggerType = 'crossing_up';
                    }
                    break;
                    
                case this.conditions.LESS_THAN:
                    if (currentPrice < alert.price && lastPrice >= alert.price) {
                        triggered = true;
                        triggerType = 'crossing_down';
                    }
                    break;
                    
                case this.conditions.ENTERING_CHANNEL:
                    if (alert.upperPrice && alert.lowerPrice) {
                        const wasOutside = lastPrice > alert.upperPrice || lastPrice < alert.lowerPrice;
                        const isInside = currentPrice <= alert.upperPrice && currentPrice >= alert.lowerPrice;
                        if (wasOutside && isInside) {
                            triggered = true;
                            triggerType = 'default';
                        }
                    }
                    break;
                    
                case this.conditions.EXITING_CHANNEL:
                    if (alert.upperPrice && alert.lowerPrice) {
                        const wasInside = lastPrice <= alert.upperPrice && lastPrice >= alert.lowerPrice;
                        const isOutside = currentPrice > alert.upperPrice || currentPrice < alert.lowerPrice;
                        if (wasInside && isOutside) {
                            triggered = true;
                            triggerType = currentPrice > alert.upperPrice ? 'crossing_up' : 'crossing_down';
                        }
                    }
                    break;
            }
            
            // Handle trigger based on expiration type
            if (triggered) {
                const currentBarTime = currentBar.t;
                
                if (alert.expiration === this.expirations.ONCE && alert.triggered) {
                    return; // Already triggered, ignore
                }
                
                if (alert.expiration === this.expirations.ONCE_PER_BAR && 
                    alert.lastTriggeredBar === currentBarTime) {
                    return; // Already triggered this bar
                }
                
                // Trigger the alert
                this.triggerAlert(alert, currentPrice, triggerType);
                alert.triggered = true;
                alert.triggeredCount++;
                alert.lastTriggeredBar = currentBarTime;
                
                // Deactivate if one-time alert
                if (alert.expiration === this.expirations.ONCE) {
                    alert.active = false;
                }
                
                this.saveAlerts();
                this.refreshAlertsList();
                this.updateBadge();
            }
        });
        
        // Update last price
        this.lastPrices[symbol] = currentPrice;
    }
    
    /**
     * Trigger an alert (show notification, play sound)
     */
    triggerAlert(alert, currentPrice, triggerType) {
        console.log('🔔 ALERT TRIGGERED:', alert.message, 'at price', currentPrice);
        
        // Play sound
        if (alert.playSound) {
            this.playAlertSound(triggerType);
        }
        
        // Show popup notification
        if (alert.showPopup) {
            this.showAlertNotification(alert, currentPrice);
        }
        
        // Flash the alert line
        this.flashAlertLine(alert);
        
        // Browser notification (if permitted)
        this.showBrowserNotification(alert, currentPrice);
    }
    
    /**
     * Show alert notification popup
     */
    showAlertNotification(alert, currentPrice) {
        const wrap = document.createElement('div');
        wrap.className = 'tlr-alert-toast-wrap';

        const notification = document.createElement('div');
        notification.className = 'alert-notification chart-toast-tooltip';

        const header = document.createElement('div');
        header.className = 'alert-notification-header';

        const iconSpan = document.createElement('span');
        iconSpan.className = 'alert-notification-icon';
        iconSpan.textContent = '🔔';

        const symbolSpan = document.createElement('span');
        symbolSpan.className = 'alert-notification-symbol';
        symbolSpan.textContent = String(alert.symbol != null ? alert.symbol : '');

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'alert-notification-close';
        closeBtn.setAttribute('aria-label', 'Close');
        closeBtn.textContent = '×';

        header.appendChild(iconSpan);
        header.appendChild(symbolSpan);
        header.appendChild(closeBtn);

        const bodyEl = document.createElement('div');
        bodyEl.className = 'alert-notification-body';

        const msg = document.createElement('div');
        msg.className = 'alert-notification-message';
        msg.textContent = String(alert.message != null ? alert.message : '');

        const priceRow = document.createElement('div');
        priceRow.className = 'alert-notification-price';
        const spanAlert = document.createElement('span');
        spanAlert.textContent = 'Alert: ' + this.formatPrice(alert.price);
        const spanCur = document.createElement('span');
        spanCur.textContent = 'Current: ' + this.formatPrice(currentPrice);
        priceRow.appendChild(spanAlert);
        priceRow.appendChild(spanCur);

        bodyEl.appendChild(msg);
        bodyEl.appendChild(priceRow);
        notification.appendChild(header);
        notification.appendChild(bodyEl);
        wrap.appendChild(notification);

        const fadeOutRemove = (dismissStack) => {
            notification.classList.remove('show');
            if (typeof dismissStack === 'function') {
                setTimeout(() => {
                    try {
                        dismissStack();
                    } catch (e) {
                        console.error(e);
                    }
                }, 280);
            } else {
                setTimeout(() => {
                    try {
                        wrap.remove();
                    } catch (e) {
                        /* ignore */
                    }
                }, 300);
            }
        };

        if (typeof window !== 'undefined' && window.__TalariaToastStack) {
            wrap.style.maxWidth = 'min(92vw, 340px)';
            wrap.style.margin = '0 auto';
            const dismiss = window.__TalariaToastStack.pushElement(wrap, { duration: 5000 });
            closeBtn.addEventListener('click', () => fadeOutRemove(dismiss));
            requestAnimationFrame(() => notification.classList.add('show'));
        } else {
            document.body.appendChild(wrap);
            setTimeout(() => notification.classList.add('show'), 10);
            closeBtn.addEventListener('click', () => fadeOutRemove(null));
            setTimeout(() => fadeOutRemove(null), 5000);
        }
    }
    
    /**
     * Format price for display
     */
    formatPrice(price) {
        if (price === null || price === undefined) return '—';
        if (this.chart && typeof this.chart.getPriceDecimals === 'function' && this.chart.yScale) {
            const range = Math.abs(this.chart.yScale.domain()[1] - this.chart.yScale.domain()[0]);
            return price.toFixed(this.chart.getPriceDecimals(range));
        }
        const decimals = price < 100 ? 5 : 2;
        return price.toFixed(decimals);
    }
    
    /**
     * Flash alert line when triggered
     */
    flashAlertLine(alert) {
        const line = this.chart.svg.select(`#alert-line-${alert.id}`);
        if (line.node()) {
            line.classed('alert-line-flash', true);
            setTimeout(() => line.classed('alert-line-flash', false), 1000);
        }
    }
    
    /**
     * Show browser notification
     */
    showBrowserNotification(alert, currentPrice) {
        if (!('Notification' in window)) return;
        
        if (Notification.permission === 'granted') {
            new Notification(`${alert.symbol} Alert`, {
                body: `${alert.message}\nCurrent: ${this.formatPrice(currentPrice)}`,
                icon: 'modules/logo-08.png',
                tag: alert.id
            });
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission();
        }
    }
    
    /**
     * Start the alert checker interval
     */
    startAlertChecker() {
        // Check alerts every 500ms (slow to 2s while replay is playing).
        this.checkInterval = setInterval(() => {
            try {
                const rs = typeof window !== 'undefined' && window.chart && window.chart.replaySystem;
                if (rs && rs.isActive && rs.isPlaying) {
                    const now = Date.now();
                    if (this._lastReplayAlertCheckAt && now - this._lastReplayAlertCheckAt < 2000) {
                        return;
                    }
                    this._lastReplayAlertCheckAt = now;
                }
            } catch (_) { /* ignore */ }
            this.checkAlerts();
        }, 500);
    }
    
    /**
     * Stop the alert checker
     */
    stopAlertChecker() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
        }
    }
    
    /**
     * Render alert lines on the chart using HTML overlay for interactivity
     */
    renderAlertLines() {
        if (!this.chart || !this.chart.svg) return;
        
        // Get the container element
        let containerEl = null;
        if (this.chart.container) {
            containerEl = typeof this.chart.container.node === 'function' 
                ? this.chart.container.node() 
                : this.chart.container;
        }
        if (!containerEl) {
            containerEl = document.getElementById('chart-container');
        }
        if (!containerEl) return;
        
        // Get or create HTML overlay container
        let overlay = document.getElementById('alertLinesOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'alertLinesOverlay';
            overlay.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 50;';
            containerEl.appendChild(overlay);
        }
        
        // Clear existing overlays
        overlay.innerHTML = '';
        
        // Also render SVG lines (non-interactive, just visual)
        let group = this.chart.svg.select('#alertLinesGroup');
        if (group.empty()) {
            group = this.chart.svg.append('g')
                .attr('id', 'alertLinesGroup')
                .attr('class', 'alert-lines-group');
        }
        group.selectAll('*').remove();
        
        const yScale = this.chart.yScale;
        const width = this.chart.w;
        const margin = this.chart.margin;
        
        if (!yScale) return;
        
        const alertSystem = this;
        
        this.alerts.forEach(alert => {
            if (!alert.active) return;
            
            const y = yScale(alert.price);
            
            // Skip if price is outside visible range
            if (y < margin.t || y > this.chart.h - margin.b) return;
            
            // SVG line (visual only)
            const dashArray = alert.lineStyle === 'dashed' ? '8,4' : 
                              alert.lineStyle === 'dotted' ? '2,2' : 'none';
            
            group.append('line')
                .attr('class', 'alert-line')
                .attr('x1', margin.l)
                .attr('x2', width - margin.r)
                .attr('y1', y)
                .attr('y2', y)
                .attr('stroke', alert.color)
                .attr('stroke-width', 1.5)
                .attr('stroke-dasharray', dashArray);
            
            // HTML overlay for label (interactive)
            const labelEl = document.createElement('div');
            labelEl.className = 'alert-label-overlay';
            labelEl.dataset.alertId = alert.id;
            const _axisLeft = !!(this.chart && this.chart.priceAxisLeft);
            const _posStyle = _axisLeft
                ? `left: 2px;`
                : `right: ${margin.r + 5}px;`;
            labelEl.style.cssText = `
                position: absolute;
                ${_posStyle}
                top: ${y - 11}px;
                height: 22px;
                display: flex;
                align-items: center;
                background: ${alert.color};
                border-radius: 3px;
                padding: 0 6px 0 8px;
                gap: 6px;
                pointer-events: all;
                cursor: ns-resize;
                user-select: none;
                z-index: 51;
            `;
            
            labelEl.innerHTML = `
                <span style="color: #fff; font-size: 11px; font-weight: 600; white-space: nowrap;">🔔 ${this.formatPrice(alert.price)}</span>
                <button class="alert-delete-x" style="
                    width: 16px;
                    height: 16px;
                    border: none;
                    background: rgba(0,0,0,0.3);
                    color: #fff;
                    border-radius: 3px;
                    cursor:default;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 12px;
                    font-weight: bold;
                    padding: 0;
                    line-height: 1;
                    transition: background 0.15s;
                ">✕</button>
            `;
            
            overlay.appendChild(labelEl);
            
            // Delete button click
            const deleteBtn = labelEl.querySelector('.alert-delete-x');
            deleteBtn.addEventListener('mouseenter', () => {
                deleteBtn.style.background = 'rgba(239, 68, 68, 0.9)';
            });
            deleteBtn.addEventListener('mouseleave', () => {
                deleteBtn.style.background = 'rgba(0,0,0,0.3)';
            });
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                alertSystem.deleteAlert(alert.id);
            });
            
            // Drag to move alert - line moves with label in real-time
            const svgLine = group.select(`line.alert-line-${alert.id}`).node() 
                || group.selectAll('line').nodes().find((_, i) => i === this.alerts.filter(a => a.active).indexOf(alert));
            
            labelEl.addEventListener('mousedown', (e) => {
                if (e.target === deleteBtn) return;
                e.preventDefault();
                
                const currentAlert = alert;
                let startY = e.clientY;
                let currentTop = parseFloat(labelEl.style.top);
                
                // Find the corresponding SVG line
                const alertIndex = alertSystem.alerts.filter(a => a.active).indexOf(currentAlert);
                const lines = group.selectAll('line').nodes();
                const lineEl = lines[alertIndex];
                
                labelEl.style.opacity = '0.8';
                document.body.style.cursor = 'ns-resize';
                
                const priceSpan = labelEl.querySelector('span');
                
                const onMouseMove = (moveEvent) => {
                    const deltaY = moveEvent.clientY - startY;
                    const newTop = currentTop + deltaY;
                    const newY = newTop + 11; // Center of label
                    
                    // Move label
                    labelEl.style.top = newTop + 'px';
                    
                    // Move SVG line in real-time
                    if (lineEl) {
                        lineEl.setAttribute('y1', newY);
                        lineEl.setAttribute('y2', newY);
                    }
                    
                    // Update price text in real-time
                    const livePrice = yScale.invert(newY);
                    if (priceSpan) {
                        priceSpan.textContent = `🔔 ${alertSystem.formatPrice(livePrice)}`;
                    }
                };
                
                const onMouseUp = (upEvent) => {
                    document.removeEventListener('mousemove', onMouseMove);
                    document.removeEventListener('mouseup', onMouseUp);
                    
                    labelEl.style.opacity = '1';
                    document.body.style.cursor = '';
                    
                    // Calculate new price from Y position
                    const finalY = parseFloat(labelEl.style.top) + 11;
                    const newPrice = yScale.invert(finalY);
                    
                    // Update alert price
                    currentAlert.price = newPrice;
                    alertSystem.saveAlerts();
                    alertSystem.renderAlertLines();
                    alertSystem.refreshAlertsList();
                };
                
                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            });
            
            // Double-click to edit
            labelEl.addEventListener('dblclick', (e) => {
                if (e.target !== deleteBtn) {
                    alertSystem.showEditAlertModal(alert);
                }
            });
            
            // Right-click context menu
            labelEl.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                alertSystem.showAlertContextMenu(e, alert);
            });
        });
    }
    
    /**
     * Show context menu for alert line
     */
    showAlertContextMenu(event, alert) {
        // Remove existing context menu
        document.querySelectorAll('.alert-context-menu').forEach(m => m.remove());
        
        const menu = document.createElement('div');
        menu.className = 'alert-context-menu';
        menu.innerHTML = `
            <div class="alert-context-item" data-action="edit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit Alert
            </div>
            <div class="alert-context-item" data-action="toggle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    ${alert.active ? 
                        '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>' :
                        '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'}
                </svg>
                ${alert.active ? 'Disable Alert' : 'Enable Alert'}
            </div>
            <div class="alert-context-divider"></div>
            <div class="alert-context-item delete" data-action="delete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                </svg>
                Delete Alert
            </div>
        `;
        
        menu.style.left = event.pageX + 'px';
        menu.style.top = event.pageY + 'px';
        document.body.appendChild(menu);
        
        // Handle actions
        menu.querySelectorAll('.alert-context-item').forEach(item => {
            item.addEventListener('click', () => {
                const action = item.dataset.action;
                switch (action) {
                    case 'edit':
                        this.showEditAlertModal(alert);
                        break;
                    case 'toggle':
                        this.toggleAlert(alert.id);
                        break;
                    case 'delete':
                        this.deleteAlert(alert.id);
                        break;
                }
                menu.remove();
            });
        });
        
        // Close on click outside
        setTimeout(() => {
            document.addEventListener('click', function closeMenu() {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            });
        }, 10);
    }
    
    /**
     * Show create alert modal
     */
    showCreateAlertModal(defaultPrice = null) {
        // Get current price if not provided
        if (defaultPrice === null && this.chart && this.chart.data && this.chart.data.length > 0) {
            defaultPrice = this.chart.data[this.chart.data.length - 1].c;
        }
        
        this.showAlertModal({
            title: 'Create Alert',
            price: defaultPrice,
            condition: this.conditions.CROSSING,
            expiration: this.expirations.EVERY_TIME,
            color: '#ff9800',
            showPopup: true,
            playSound: true
        });
    }
    
    /**
     * Show edit alert modal
     */
    showEditAlertModal(alert) {
        this.showAlertModal({
            title: 'Edit Alert',
            isEdit: true,
            alertId: alert.id,
            price: alert.price,
            condition: alert.condition,
            expiration: alert.expiration,
            message: alert.message,
            color: alert.color,
            showPopup: alert.showPopup,
            playSound: alert.playSound
        });
    }
    
    /**
     * Show alert modal (create/edit)
     */
    showAlertModal(options) {
        document.querySelectorAll('.alert-settings-popup, .alert-modal-overlay').forEach(m => m.remove());

        const symbol = this.getSymbolName();
        const priceVal = options.price != null && options.price !== ''
            ? this.formatPrice(options.price)
            : '';
        const esc = (s) => String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/"/g, '&quot;');

        const modal = document.createElement('div');
        modal.className = 'overlay-settings-popup alert-settings-popup open';
        modal.innerHTML = `
            <div class="overlay-settings-content alert-settings-content" role="dialog" aria-modal="true" aria-label="${esc(options.title)}">
                <div class="overlay-settings-header">
                    <span class="overlay-settings-title">${esc(options.title)}</span>
                    <button type="button" class="overlay-settings-close alert-modal-close" aria-label="Close">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <div class="overlay-settings-body alert-settings-body">
                    <div class="alert-field">
                        <label for="alertSymbol">Symbol</label>
                        <input type="text" class="alert-input" id="alertSymbol" value="${esc(symbol)}" readonly>
                    </div>
                    <div class="alert-field">
                        <label for="alertPrice">Price</label>
                        <input type="number" step="any" class="alert-input" id="alertPrice" value="${esc(priceVal)}">
                    </div>
                    <div class="alert-field">
                        <label for="alertCondition">Condition</label>
                        <select class="alert-select" id="alertCondition">
                            <option value="crossing" ${options.condition === 'crossing' ? 'selected' : ''}>Crossing</option>
                            <option value="crossing_up" ${options.condition === 'crossing_up' ? 'selected' : ''}>Crossing up</option>
                            <option value="crossing_down" ${options.condition === 'crossing_down' ? 'selected' : ''}>Crossing down</option>
                            <option value="greater_than" ${options.condition === 'greater_than' ? 'selected' : ''}>Greater than</option>
                            <option value="less_than" ${options.condition === 'less_than' ? 'selected' : ''}>Less than</option>
                        </select>
                    </div>
                    <div class="alert-field">
                        <label for="alertExpiration">Trigger</label>
                        <select class="alert-select" id="alertExpiration">
                            <option value="every_time" ${options.expiration === 'every_time' ? 'selected' : ''}>Every time</option>
                            <option value="once" ${options.expiration === 'once' ? 'selected' : ''}>Only once</option>
                            <option value="once_per_bar" ${options.expiration === 'once_per_bar' ? 'selected' : ''}>Once per bar</option>
                        </select>
                    </div>
                    <div class="alert-field">
                        <label for="alertMessage">Message</label>
                        <input type="text" class="alert-input" id="alertMessage" value="${esc(options.message || '')}" placeholder="Optional alert message">
                    </div>
                    <div class="alert-field">
                        <label>Line color</label>
                        <div class="alert-color-picker">
                            <input type="color" id="alertColor" value="${esc(options.color || '#ff9800')}">
                            <div class="alert-color-presets">
                                <button type="button" class="alert-color-preset${(options.color || '#ff9800') === '#ff9800' ? ' is-active' : ''}" data-color="#ff9800" style="background:#ff9800" aria-label="Orange"></button>
                                <button type="button" class="alert-color-preset" data-color="#f44336" style="background:#f44336" aria-label="Red"></button>
                                <button type="button" class="alert-color-preset" data-color="#4caf50" style="background:#4caf50" aria-label="Green"></button>
                                <button type="button" class="alert-color-preset" data-color="#2196f3" style="background:#2196f3" aria-label="Blue"></button>
                                <button type="button" class="alert-color-preset" data-color="#9c27b0" style="background:#9c27b0" aria-label="Purple"></button>
                            </div>
                        </div>
                    </div>
                    <div class="alert-field alert-checkboxes">
                        <label class="alert-checkbox-label">
                            <input type="checkbox" id="alertShowPopup" ${options.showPopup ? 'checked' : ''}>
                            Show popup
                        </label>
                        <label class="alert-checkbox-label">
                            <input type="checkbox" id="alertPlaySound" ${options.playSound ? 'checked' : ''}>
                            Play sound
                        </label>
                    </div>
                </div>
                <div class="overlay-settings-footer">
                    <button type="button" class="overlay-btn-cancel alert-modal-btn cancel">Cancel</button>
                    <button type="button" class="overlay-btn-ok alert-modal-btn primary">${options.isEdit ? 'Update' : 'Create'}</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const onKey = (e) => {
            if (e.key === 'Escape') closeModal();
        };
        const closeModal = () => {
            document.removeEventListener('keydown', onKey);
            modal.remove();
        };
        document.addEventListener('keydown', onKey);

        modal.querySelectorAll('.alert-color-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const colorInput = document.getElementById('alertColor');
                if (colorInput) colorInput.value = btn.dataset.color;
                modal.querySelectorAll('.alert-color-preset').forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
            });
        });

        modal.querySelector('.alert-modal-close').addEventListener('click', closeModal);
        modal.querySelector('.alert-modal-btn.cancel').addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        modal.querySelector('.alert-modal-btn.primary').addEventListener('click', () => {
            const price = parseFloat(document.getElementById('alertPrice').value);
            const condition = document.getElementById('alertCondition').value;
            const expiration = document.getElementById('alertExpiration').value;
            const message = document.getElementById('alertMessage').value;
            const color = document.getElementById('alertColor').value;
            const showPopup = document.getElementById('alertShowPopup').checked;
            const playSound = document.getElementById('alertPlaySound').checked;
            
            if (isNaN(price)) {
                if (this.chart && typeof this.chart.showNotification === 'function') {
                    this.chart.showNotification('Please enter a valid price');
                }
                return;
            }

            document.removeEventListener('keydown', onKey);
            if (options.isEdit) {
                this.updateAlert(options.alertId, {
                    price,
                    condition,
                    expiration,
                    message: message || `Price ${condition} ${price}`,
                    color,
                    showPopup,
                    playSound
                });
            } else {
                this.createAlert({
                    price,
                    condition,
                    expiration,
                    message: message || `Price ${condition} ${price}`,
                    color,
                    showPopup,
                    playSound
                });
            }
            
            modal.remove();
        });
        
        // Focus price input
        setTimeout(() => document.getElementById('alertPrice').focus(), 100);
    }
    
    /**
     * Refresh the alerts list in the panel
     */
    refreshAlertsList() {
        if (!this.alertsList) return;
        
        if (this.alerts.length === 0) {
            this.alertsList.innerHTML = `
                <div class="alerts-empty">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                        <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                    </svg>
                    <p>No alerts</p>
                    <span>Create your first alert using the button above or right-click on the chart</span>
                </div>
            `;
            return;
        }
        
        this.alertsList.innerHTML = this.alerts.map(alert => `
            <div class="alert-item ${alert.active ? '' : 'inactive'}" data-alert-id="${alert.id}">
                <div class="alert-item-color" style="background: ${alert.color}"></div>
                <div class="alert-item-content">
                    <div class="alert-item-header">
                        <span class="alert-item-symbol">${alert.symbol}</span>
                        <span class="alert-item-condition">${this.formatCondition(alert.condition)}</span>
                    </div>
                    <div class="alert-item-price">${this.formatPrice(alert.price)}</div>
                    ${alert.message ? `<div class="alert-item-message">${alert.message}</div>` : ''}
                    <div class="alert-item-meta">
                        <span class="alert-item-expiration">${this.formatExpiration(alert.expiration)}</span>
                        ${alert.triggeredCount > 0 ? `<span class="alert-item-count">Triggered ${alert.triggeredCount}x</span>` : ''}
                    </div>
                </div>
                <div class="alert-item-actions">
                    <button class="alert-item-btn toggle" title="${alert.active ? 'Disable' : 'Enable'}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            ${alert.active ? 
                                '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>' :
                                '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'}
                        </svg>
                    </button>
                    <button class="alert-item-btn edit" title="Edit">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="alert-item-btn delete" title="Delete">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            <line x1="10" y1="11" x2="10" y2="17"/>
                            <line x1="14" y1="11" x2="14" y2="17"/>
                        </svg>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Add event listeners
        this.alertsList.querySelectorAll('.alert-item').forEach(item => {
            const alertId = item.dataset.alertId;
            
            item.querySelector('.toggle').addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleAlert(alertId);
            });
            
            item.querySelector('.edit').addEventListener('click', (e) => {
                e.stopPropagation();
                const alert = this.alerts.find(a => a.id === alertId);
                if (alert) this.showEditAlertModal(alert);
            });
            
            item.querySelector('.delete').addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteAlert(alertId);
            });
            
            // Click to jump to price
            item.addEventListener('click', () => {
                const alert = this.alerts.find(a => a.id === alertId);
                if (alert && this.chart && typeof this.chart.jumpToPrice === 'function') {
                    // Center on alert price
                    this.chart.centerOnPrice(alert.price);
                }
            });
        });
    }
    
    /**
     * Format condition for display
     */
    formatCondition(condition) {
        const names = {
            crossing: 'Crossing',
            crossing_up: 'Crossing Up',
            crossing_down: 'Crossing Down',
            greater_than: 'Greater Than',
            less_than: 'Less Than',
            entering_channel: 'Entering Channel',
            exiting_channel: 'Exiting Channel'
        };
        return names[condition] || condition;
    }
    
    /**
     * Format expiration for display
     */
    formatExpiration(expiration) {
        const names = {
            once: 'Once',
            every_time: 'Every time',
            once_per_bar: 'Once per bar'
        };
        return names[expiration] || expiration;
    }
    
    /**
     * Update badge count
     */
    updateBadge() {
        if (!this.alertBadge) return;
        
        const activeCount = this.alerts.filter(a => a.active).length;
        
        if (activeCount > 0) {
            this.alertBadge.textContent = activeCount;
            this.alertBadge.style.display = 'flex';
        } else {
            this.alertBadge.style.display = 'none';
        }
    }
    
    /**
     * Load alerts from storage
     */
    loadAlerts() {
        try {
            const stored = userStorage.getItem(this.storageKey);
            if (stored) {
                this.alerts = JSON.parse(stored);
                console.log('📂 Loaded', this.alerts.length, 'alerts from storage');
            }
        } catch (e) {
            console.error('Failed to load alerts:', e);
            this.alerts = [];
        }
    }
    
    /**
     * Save alerts to storage
     */
    saveAlerts() {
        try {
            userStorage.setItem(this.storageKey, JSON.stringify(this.alerts));
        } catch (e) {
            console.error('Failed to save alerts:', e);
        }
    }
    
    /**
     * Create alert from right-click on chart
     */
    createAlertAtPrice(price) {
        this.showCreateAlertModal(price);
    }
    
    /**
     * Get all active alerts
     */
    getActiveAlerts() {
        return this.alerts.filter(a => a.active);
    }
    
    /**
     * Clear all alerts
     */
    clearAllAlerts() {
        if (confirm('Delete all alerts? This cannot be undone.')) {
            this.alerts = [];
            this.saveAlerts();
            this.renderAlertLines();
            this.refreshAlertsList();
            this.updateBadge();
        }
    }
    
    /**
     * Destroy the alert system
     */
    destroy() {
        this.stopAlertChecker();
        this.chart.svg.select('#alertLinesGroup').remove();
    }
}

// Make globally available
window.AlertSystem = AlertSystem;

console.log('🔔 alert-system.js loaded');
