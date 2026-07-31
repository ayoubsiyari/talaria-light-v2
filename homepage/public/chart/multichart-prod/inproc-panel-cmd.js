/**
 * inproc-panel-cmd.js — same-document multichart peer command applicator.
 *
 * Replaces panel-cmd-bridge.js for in-process panels (no iframe / postMessage).
 * Each peer Chart gets MultichartInProcCmd.attach(chart, panelId) → { apply, dispose }.
 */
(function (global) {
    'use strict';

    function hostChartOf(ch) {
        try {
            if (ch && typeof ch._multichartGetHostChart === 'function') {
                const h = ch._multichartGetHostChart();
                if (h) return h;
            }
        } catch (_) {}
        return (global && global.chart) || null;
    }

    function softActivatePeerReplay(ch, rs, ts) {
        if (!rs) return;
        // Never call enterReplayMode(number) — it treats the timestamp as options
        // and ignores the playhead. Prefer a proper enter when bars exist; otherwise
        // soft-activate so applyMultichartMirrorFrame can share host series.
        if (rs.isActive) return;
        const hasBars = Array.isArray(ch && ch.rawData) && ch.rawData.length > 0;
        if (hasBars && typeof rs.enterReplayMode === 'function') {
            try {
                rs.enterReplayMode({
                    preservePlayhead: true,
                    initialReplayTimestamp: Number.isFinite(ts) ? ts : undefined,
                });
            } catch (_) { /* fall through */ }
        }
        if (!rs.isActive) rs.isActive = true;
        if (!Array.isArray(rs.fullRawData) || !rs.fullRawData.length) {
            try {
                const host = hostChartOf(ch);
                const hrs = host && host.replaySystem;
                if (hrs && Array.isArray(hrs.fullRawData) && hrs.fullRawData.length) {
                    rs.fullRawData = hrs.fullRawData;
                } else if (Array.isArray(ch._panelFullRawData) && ch._panelFullRawData.length) {
                    rs.fullRawData = ch._panelFullRawData;
                } else if (Array.isArray(ch.rawData) && ch.rawData.length) {
                    rs.fullRawData = ch.rawData;
                }
            } catch (_) { /* ignore */ }
        }
        if (Number.isFinite(ts)) rs.replayTimestamp = ts;
    }

    function applyReplayFrame(ch, args) {
        if (!ch || !args || typeof args !== 'object') return false;
        const rs = ensureReplay(ch);
        if (!rs || typeof rs.applyMultichartMirrorFrame !== 'function') return false;
        const ts = Number(args.timestamp);
        softActivatePeerReplay(ch, rs, ts);
        try {
            return !!rs.applyMultichartMirrorFrame(args);
        } catch (_) {
            return false;
        }
    }

    function ensureReplay(ch) {
        if (!ch) return null;
        if (!ch.replaySystem && typeof ch.initReplaySystem === 'function') {
            try { ch.initReplaySystem(); } catch (_) {}
        }
        return ch.replaySystem || null;
    }

    function mirrorHostSession(ch) {
        const host = hostChartOf(ch);
        if (!host || !ch) return;
        try {
            if (host.backtestingSession) ch.backtestingSession = host.backtestingSession;
            if (host.isBacktestMode) ch.isBacktestMode = true;
            if (host.activeTradingSessionId != null) {
                ch.activeTradingSessionId = host.activeTradingSessionId;
            }
        } catch (_) {}
    }

    function attach(chart, panelId) {
        const pid = String(panelId || 'B');
        let disposed = false;
        let pendingPlay = false;
        let pendingSpeed = 1;
        let pendingMode = 'tick';

        function apply(cmd, args) {
            if (disposed) return Promise.reject(new Error('inproc cmd disposed'));
            const ch = chart;
            if (!ch) return Promise.reject(new Error('chart missing'));
            args = args && typeof args === 'object' ? args : {};

            try {
                switch (String(cmd || '')) {
                    case 'setTimeframe': {
                        const tf = String(args.tf || '').trim();
                        if (!tf) throw new Error('setTimeframe: missing tf');
                        const fromHost = args.__fromHostFanout === true;
                        if (fromHost) ch._mcIntervalSyncOn = true;
                        if (typeof ch.setTimeframe !== 'function') {
                            return Promise.resolve(null);
                        }
                        const hasBars = Array.isArray(ch.data) && ch.data.length > 0;
                        // TF label already matches but series empty → still remirror.
                        if (ch.currentTimeframe === tf && hasBars && !fromHost) {
                            return Promise.resolve(null);
                        }
                        // Same-pair host fan-out: prefer mirror after host commit.
                        // Never fire parallel full-history refetches (tab OOM).
                        if (fromHost
                            && typeof ch._multichartMirrorHostTfSwitchIfReady === 'function'
                            && !(typeof ch._isIndependentMultichartPair === 'function'
                                && ch._isIndependentMultichartPair())) {
                            const tryMirror = () => {
                                try {
                                    return !!ch._multichartMirrorHostTfSwitchIfReady(tf, {
                                        fromHostFanout: true,
                                    });
                                } catch (_) {
                                    return false;
                                }
                            };
                            if (tryMirror()) return Promise.resolve(null);
                            return new Promise((resolve) => {
                                let n = 0;
                                const tick = () => {
                                    n += 1;
                                    if (tryMirror()) {
                                        resolve(null);
                                        return;
                                    }
                                    const host = hostChartOf(ch);
                                    const busy = !!(host
                                        && (host._timeframeSwitching || host._pairSwitchLoading));
                                    // Wait while host is busy; otherwise fall through quickly.
                                    if (busy && n < 120) {
                                        setTimeout(tick, 50);
                                        return;
                                    }
                                    if (!busy && n < 8) {
                                        setTimeout(tick, 50);
                                        return;
                                    }
                                    // Last resort: setTimeframe (still tagged fanout so
                                    // chart.js waits/mirrors instead of N× refetch).
                                    if (ch.currentTimeframe === tf && Array.isArray(ch.data)
                                        && ch.data.length > 0) {
                                        resolve(null);
                                        return;
                                    }
                                    ch._mcFromHostFanout = true;
                                    let ret;
                                    try {
                                        ret = ch.setTimeframe(tf);
                                    } catch (_) {
                                        ch._mcFromHostFanout = false;
                                        resolve(null);
                                        return;
                                    }
                                    Promise.resolve(ret).then(() => resolve(null)).catch(() => resolve(null))
                                        .then(() => { ch._mcFromHostFanout = false; });
                                };
                                tick();
                            });
                        }
                        if (ch.currentTimeframe === tf && hasBars) {
                            return Promise.resolve(null);
                        }
                        ch._mcFromHostFanout = fromHost;
                        let ret;
                        try {
                            ret = ch.setTimeframe(tf);
                        } catch (_) {
                            ch._mcFromHostFanout = false;
                            return Promise.resolve(null);
                        }
                        return Promise.resolve(ret).then(() => null).catch(() => null)
                            .then((v) => { ch._mcFromHostFanout = false; return v; });
                    }
                    case 'loadFile': {
                        mirrorHostSession(ch);
                        const fid = args.fileId != null ? String(args.fileId) : '';
                        if (!fid) throw new Error('loadFile: missing fileId');
                        const host = hostChartOf(ch);
                        const replayTs = Number.isFinite(Number(args.replayTimestamp))
                            ? Number(args.replayTimestamp)
                            : Number(host && host.replaySystem && host.replaySystem.replayTimestamp);
                        // Prefer multichart load APIs whenever available — gating on
                        // backtestingSession left peers on loadFileData without
                        // symbol/OHLC/replay master seeding.
                        let p;
                        if (typeof ch.loadMultichartPanelFile === 'function') {
                            p = ch.loadMultichartPanelFile(fid, {
                                force: !!args.force,
                                replayTimestamp: Number.isFinite(replayTs) ? replayTs : undefined,
                                symbol: args.symbol,
                            });
                        } else if (typeof ch.loadMultichartPanelFromHost === 'function') {
                            p = ch.loadMultichartPanelFromHost({
                                fileId: fid,
                                force: !!args.force,
                                replayTimestamp: Number.isFinite(replayTs) ? replayTs : undefined,
                                symbol: args.symbol,
                            });
                        } else {
                            p = ch.loadFileData(fid);
                        }
                        const afterLoad = function () {
                            try {
                                if (args.symbol && !ch.currentSymbol) ch.currentSymbol = String(args.symbol);
                                if (typeof ch.updateChartOHLCSymbol === 'function') {
                                    ch.updateChartOHLCSymbol(ch.currentSymbol || args.symbol || 'CHART');
                                }
                                const last = Array.isArray(ch.data) && ch.data.length
                                    ? ch.data[ch.data.length - 1] : null;
                                if (last && typeof ch.updateOHLCFromCandle === 'function') {
                                    ch.updateOHLCFromCandle(last);
                                }
                            } catch (_) { /* ignore */ }
                            return null;
                        };
                        if (p && typeof p.then === 'function') return p.then(afterLoad);
                        afterLoad();
                        return Promise.resolve(null);
                    }
                    case 'setChartType': {
                        const ct = args.chartType ? String(args.chartType) : null;
                        if (!ct) throw new Error('setChartType: missing chartType');
                        if (!ch.chartSettings) ch.chartSettings = {};
                        ch.chartSettings.chartType = ct;
                        if (typeof ch.render === 'function') ch.render();
                        return Promise.resolve(null);
                    }
                    case 'setActiveDrawingTool': {
                        const dm = ch.drawingManager;
                        if (!dm) return Promise.resolve(null);
                        const tool = args.tool ? String(args.tool) : null;
                        if (!tool) {
                            if (typeof dm.clearTool === 'function') dm.clearTool();
                            else dm.currentTool = null;
                        } else if (typeof dm.setTool === 'function') {
                            dm.setTool(tool);
                        }
                        return Promise.resolve(null);
                    }
                    case 'clearActiveDrawingTool': {
                        const dm = ch.drawingManager;
                        if (dm && typeof dm.clearTool === 'function') dm.clearTool();
                        else if (dm) dm.currentTool = null;
                        return Promise.resolve(null);
                    }
                    case 'deselectDrawings': {
                        const dm = ch.drawingManager;
                        if (dm && typeof dm.deselectAll === 'function') {
                            dm.deselectAll({ forSelectionChange: true });
                        }
                        if (typeof ch.render === 'function') ch.render();
                        return Promise.resolve(null);
                    }
                    case 'closeDrawingSettings': {
                        const dm = ch.drawingManager;
                        if (dm && dm.settingsPanel && typeof dm.settingsPanel.hide === 'function') {
                            dm.settingsPanel.hide();
                        }
                        return Promise.resolve(null);
                    }
                    case 'addIndicator': {
                        if (typeof ch.addIndicator !== 'function') {
                            throw new Error('addIndicator unavailable');
                        }
                        const type = String(args.type || '').trim();
                        if (!type) throw new Error('addIndicator: missing type');
                        const indParams = Object.assign({}, args.params || {}, args.style || {});
                        const ind = Object.keys(indParams).length
                            ? ch.addIndicator(type, indParams)
                            : ch.addIndicator(type);
                        if (typeof ch.render === 'function') ch.render();
                        return Promise.resolve({ chartId: ind && ind.id ? ind.id : null, type: type });
                    }
                    case 'removeIndicator': {
                        if (typeof ch.removeIndicator === 'function' && args.id) {
                            ch.removeIndicator(args.id);
                        }
                        return Promise.resolve(null);
                    }
                    case 'getIndicators': {
                        const list = (ch.indicators && Array.isArray(ch.indicators.active))
                            ? ch.indicators.active.map(function (i) {
                                return { id: i.id, type: i.type };
                            })
                            : [];
                        return Promise.resolve({ indicators: list });
                    }
                    case 'applyV9UiSettings': {
                        if (args.settings && typeof global.talariaApplyV9ThemeSettings === 'function') {
                            try { global.talariaApplyV9ThemeSettings(args.settings); } catch (_) {}
                        }
                        return Promise.resolve(null);
                    }
                    case 'setV9PanelEmbed':
                        // In-proc panels share the host document — no embed chrome flag needed.
                        return Promise.resolve(null);
                    case 'syncFromHost': {
                        ch._mcIntervalSyncOn = !!args.syncTimeframe;
                        const host = hostChartOf(ch);
                        if (!host) return Promise.resolve(null);
                        mirrorHostSession(ch);
                        if (args.syncTimeframe && host.currentTimeframe
                            && ch.currentTimeframe !== host.currentTimeframe
                            && typeof ch.setTimeframe === 'function') {
                            try { ch.setTimeframe(host.currentTimeframe); } catch (_) {}
                        }
                        const syncTs = host.replaySystem && host.replaySystem.isActive
                            ? Number(host.replaySystem.replayTimestamp)
                            : NaN;
                        if (args.syncSymbol && host.currentFileId != null
                            && String(ch.currentFileId || '') !== String(host.currentFileId)) {
                            return apply('loadFile', {
                                fileId: host.currentFileId,
                                force: !!args.force,
                                replayTimestamp: syncTs,
                            });
                        }
                        if (Number.isFinite(syncTs)) {
                            return apply('replayEnter', { timestamp: syncTs });
                        }
                        return Promise.resolve(null);
                    }
                    case 'syncReplayFromHost': {
                        const host = hostChartOf(ch);
                        const hrs = host && host.replaySystem;
                        if (!hrs || !hrs.isActive || hrs.isPlaying) return Promise.resolve(null);
                        const ts = Number(hrs.replayTimestamp);
                        if (!Number.isFinite(ts)) return Promise.resolve(null);
                        return apply('replayTick', { timestamp: ts });
                    }
                    case 'extendReplayMasterFromHost': {
                        if (typeof ch._tryExtendReplayMasterFromParent === 'function') {
                            try { ch._tryExtendReplayMasterFromParent({ lite: !!(args && args.lite) }); } catch (_) {}
                        }
                        if (typeof ch.scheduleRender === 'function') ch.scheduleRender();
                        return Promise.resolve({ extended: true });
                    }
                    case 'replayEnter': {
                        mirrorHostSession(ch);
                        const rs = ensureReplay(ch);
                        const ts = Number(args.timestamp);
                        if (!rs || !Number.isFinite(ts)) return Promise.resolve(null);
                        softActivatePeerReplay(ch, rs, ts);
                        if (typeof rs.goToReplayTimestamp === 'function') {
                            try { rs.goToReplayTimestamp(ts); } catch (_) {}
                        } else if (typeof rs.applyMultichartMirrorFrame === 'function') {
                            try {
                                rs.applyMultichartMirrorFrame({
                                    timestamp: ts,
                                    isPlaying: false,
                                    hostFileId: args.hostFileId,
                                });
                            } catch (_) {}
                        }
                        if (typeof ch.scheduleRender === 'function') ch.scheduleRender();
                        return Promise.resolve(null);
                    }
                    case 'replayExit': {
                        const rs = ch.replaySystem;
                        if (rs && rs.isActive && typeof rs.exitReplayMode === 'function') {
                            try { rs.exitReplayMode(); } catch (_) {}
                        }
                        ch._multichartPassivePlayActive = false;
                        pendingPlay = false;
                        return Promise.resolve(null);
                    }
                    case 'replayPlay': {
                        pendingPlay = true;
                        if (Number.isFinite(args.speed)) pendingSpeed = args.speed;
                        if (typeof args.mode === 'string') pendingMode = args.mode;
                        ch._multichartPassivePlayActive = true;
                        const rs = ensureReplay(ch);
                        const host = hostChartOf(ch);
                        const hostTs = Number(host && host.replaySystem && host.replaySystem.replayTimestamp);
                        const argTs = Number(args.timestamp);
                        const playTs = Number.isFinite(argTs) ? argTs
                            : (Number.isFinite(hostTs) ? hostTs : NaN);
                        softActivatePeerReplay(ch, rs, playTs);
                        if (rs && !rs.userHasPanned) rs.autoScrollEnabled = true;
                        // Immediate frame so peers don't sit idle until the next rAF.
                        if (Number.isFinite(playTs)) {
                            applyReplayFrame(ch, {
                                timestamp: playTs,
                                isPlaying: true,
                                speed: pendingSpeed,
                                mode: pendingMode,
                                hostFileId: host && host.currentFileId != null
                                    ? String(host.currentFileId) : undefined,
                            });
                        }
                        return Promise.resolve(null);
                    }
                    case 'replayPause': {
                        pendingPlay = false;
                        ch._multichartPassivePlayActive = false;
                        return Promise.resolve(null);
                    }
                    case 'replaySetSpeed': {
                        if (Number.isFinite(args.speed)) pendingSpeed = args.speed;
                        const rs = ch.replaySystem;
                        if (rs && Number.isFinite(args.speed)) rs.speed = args.speed;
                        return Promise.resolve(null);
                    }
                    case 'replaySetMode': {
                        if (typeof args.mode === 'string') pendingMode = args.mode;
                        const rs = ch.replaySystem;
                        if (rs && typeof args.mode === 'string') {
                            if (typeof rs.setPlaybackMode === 'function') rs.setPlaybackMode(args.mode);
                            else rs.playbackMode = args.mode;
                        }
                        return Promise.resolve(null);
                    }
                    case 'replaySetStepTf': {
                        const rs = ch.replaySystem;
                        if (rs) {
                            rs.stepTimeframeOverride = args.tf == null ? null : args.tf;
                        }
                        return Promise.resolve(null);
                    }
                    case 'replayFrame': {
                        applyReplayFrame(ch, args);
                        return Promise.resolve(null);
                    }
                    case 'replayTick': {
                        const rs = ensureReplay(ch);
                        const ts = Number(args.timestamp);
                        if (!rs || !Number.isFinite(ts)) return Promise.resolve(null);
                        if (!rs.isActive && typeof rs.enterReplayMode === 'function') {
                            try { rs.enterReplayMode(ts); } catch (_) {}
                        } else if (typeof rs.goToReplayTimestamp === 'function') {
                            try { rs.goToReplayTimestamp(ts); } catch (_) {}
                        } else {
                            applyReplayFrame(ch, { timestamp: ts, isPlaying: false });
                        }
                        if (typeof ch.scheduleRender === 'function') ch.scheduleRender();
                        return Promise.resolve(null);
                    }
                    case 'setChartCursorType': {
                        if (typeof ch.setChartCursorType === 'function') {
                            ch.setChartCursorType(args.cursorType || args.type || null);
                        }
                        return Promise.resolve(null);
                    }
                    case 'clearDraftPreview':
                    case 'setDraftPreview':
                    case 'reloadDrawings':
                    case 'clearOnlyDrawings':
                    case 'clearOnlyIndicators':
                    case 'clearDrawingsAndIndicators':
                    case 'deleteSelectedDrawings':
                    case 'rollbackPickStart':
                    case 'rollbackPickStop':
                    case 'replayCut':
                        // Best-effort no-ops / thin forwards for parity with applyHostCommand.
                        return Promise.resolve(null);
                    default:
                        throw new Error('unknown inproc panel-cmd: ' + cmd);
                }
            } catch (e) {
                return Promise.reject(e);
            }
        }

        function applyMsg(msg) {
            if (!msg || typeof msg !== 'object') return;
            if (msg.type !== 'panel-cmd') return;
            if (msg.target && msg.target !== pid && msg.target !== '*') return;
            if (msg.cmd === 'replayFrame') {
                applyReplayFrame(chart, msg.args || {});
                return;
            }
            apply(msg.cmd, msg.args || {}).catch(function () { /* fire-and-forget */ });
        }

        return {
            panelId: pid,
            apply: apply,
            applyMsg: applyMsg,
            dispose: function () { disposed = true; },
        };
    }

    global.MultichartInProcCmd = { attach: attach };
})(typeof window !== 'undefined' ? window : globalThis);
