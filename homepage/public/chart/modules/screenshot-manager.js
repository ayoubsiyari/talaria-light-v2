/**
 * Screenshot Manager
 * Handles chart screenshot functionality with various options
 */

class ScreenshotManager {
    constructor(chart) {
        this.chart = chart;
        this._brandLogoImage = null;
        this._brandLogoLoadPromise = null;
        this._brandLogoBounds = null;
        /** @type {Promise<boolean>|null} */
        this._zainFontLoadPromise = null;
        this.init();
    }

    async copyText(text) {
        try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (err) {
            // Ignore and fall back
        }
        try {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.top = '0';
            textarea.style.left = '0';
            textarea.style.width = '2em';
            textarea.style.height = '2em';
            textarea.style.padding = '0';
            textarea.style.border = 'none';
            textarea.style.outline = 'none';
            textarea.style.boxShadow = 'none';
            textarea.style.background = 'transparent';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(textarea);
            return !!ok;
        } catch (err) {
            return false;
        }
    }

    isLightColor(colorValue) {
        if (!colorValue || typeof colorValue !== 'string') return false;

        const color = colorValue.trim();
        let r;
        let g;
        let b;

        const rgbMatch = color.match(/^rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (rgbMatch) {
            r = parseInt(rgbMatch[1], 10);
            g = parseInt(rgbMatch[2], 10);
            b = parseInt(rgbMatch[3], 10);
        } else if (color.startsWith('#')) {
            let hex = color.slice(1);
            if (hex.length === 3) {
                hex = hex.split('').map((ch) => ch + ch).join('');
            }
            if (hex.length !== 6) return false;
            r = parseInt(hex.slice(0, 2), 16);
            g = parseInt(hex.slice(2, 4), 16);
            b = parseInt(hex.slice(4, 6), 16);
        } else {
            return false;
        }

        if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return false;

        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return luminance > 0.65;
    }

    prepareScreenshotClone(clonedDoc, sourceElement = null) {
        if (!clonedDoc) return;

        const backgroundColor = this.getScreenshotBackgroundColor(sourceElement || document.getElementById('chart-container'));
        const useDarkBrand = this.isLightColor(backgroundColor);
        const toAbsoluteAssetUrl = (relativePath) => {
            try {
                var rel = String(relativePath || '').replace(/^\//, '');
                if (rel.indexOf('modules/') === 0) {
                    var path = window.location && window.location.pathname ? window.location.pathname : '';
                    if (path.indexOf('/dist-v9/') >= 0 || path.indexOf('/dist-v9') >= 0) {
                        return new URL('/chart/' + rel, window.location.origin).href;
                    }
                }
                return new URL(relativePath, window.location.href).href;
            } catch (error) {
                return relativePath;
            }
        };

        const symbolSrc = toAbsoluteAssetUrl(useDarkBrand ? 'modules/logo-09.png' : 'modules/logo-08.png');
        const wordmarkSrc = toAbsoluteAssetUrl(useDarkBrand ? 'modules/logo-14.png' : 'modules/logo-05.png');

        const chartBrand = clonedDoc.querySelector('.chart-brand');
        if (chartBrand) {
            chartBrand.style.display = 'block';
            chartBrand.style.visibility = 'visible';
            chartBrand.style.opacity = '1';
        }

        clonedDoc.querySelectorAll('.chart-brand .brand-stack').forEach((stack) => {
            stack.style.visibility = 'visible';
            stack.style.opacity = '1';
        });

        clonedDoc.querySelectorAll('.chart-brand .logo-top').forEach((img) => {
            img.setAttribute('src', symbolSrc);
            img.setAttribute('crossorigin', 'anonymous');
            img.style.setProperty('filter', 'none', 'important');
            img.style.opacity = '1';
            img.style.visibility = 'visible';
        });

        clonedDoc.querySelectorAll('.chart-brand .logo-bottom').forEach((el) => {
            if (el.tagName === 'IMG') {
                el.setAttribute('src', wordmarkSrc);
                el.setAttribute('crossorigin', 'anonymous');
                el.style.setProperty('filter', 'none', 'important');
            } else {
                el.style.setProperty('max-width', '300px', 'important');
                el.style.setProperty('opacity', '1', 'important');
                el.style.setProperty('overflow', 'visible', 'important');
            }
            el.style.opacity = '1';
            el.style.visibility = 'visible';
        });

        clonedDoc.querySelectorAll('.chart-brand .logo-bottom-wrap').forEach((wrap) => {
            wrap.style.maxWidth = '300px';
            wrap.style.opacity = '1';
        });

        const darkStack = clonedDoc.querySelector('.chart-brand .logo-dark');
        const lightStack = clonedDoc.querySelector('.chart-brand .logo-light');
        if (darkStack) darkStack.style.display = useDarkBrand ? 'none' : 'block';
        if (lightStack) lightStack.style.display = useDarkBrand ? 'block' : 'none';
    }

    flashCapture() {
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            inset: 0;
            z-index: 100003;
            background: #ffffff;
            opacity: 0;
            pointer-events: none;
            transition: opacity 60ms ease-in;
        `;
        document.body.appendChild(flash);
        requestAnimationFrame(() => {
            flash.style.opacity = '0.82';
            setTimeout(() => {
                flash.style.transition = 'opacity 220ms ease-out';
                flash.style.opacity = '0';
                setTimeout(() => flash.remove(), 240);
            }, 70);
        });
    }

    resolveAssetUrl(relativePath) {
        try {
            var rel = String(relativePath || '').replace(/^\//, '');
            if (rel.indexOf('modules/') === 0) {
                var path = window.location && window.location.pathname ? window.location.pathname : '';
                if (path.indexOf('/dist-v9/') >= 0 || path.indexOf('/dist-v9') >= 0) {
                    return new URL('/chart/' + rel, window.location.origin).href;
                }
            }
            return new URL(relativePath, window.location.href).href;
        } catch (error) {
            return relativePath;
        }
    }

    async getBrandLogoImage() {
        if (this._brandLogoImage && this._brandLogoImage.complete && this._brandLogoImage.naturalWidth > 0) {
            return this._brandLogoImage;
        }

        if (this._brandLogoLoadPromise) {
            return this._brandLogoLoadPromise;
        }

        const candidates = ['modules/logo-05.png', 'modules/logo-14.png', 'modules/logo-04.png', 'modules/logo-09.png'];

        this._brandLogoLoadPromise = new Promise((resolve) => {
            const tryLoad = (index) => {
                if (index >= candidates.length) {
                    this._brandLogoLoadPromise = null;
                    resolve(null);
                    return;
                }

                const image = new Image();
                image.decoding = 'async';
                image.onload = () => {
                    image.__talariaSource = candidates[index];
                    this._brandLogoImage = image;
                    this._brandLogoBounds = null;
                    this._brandLogoLoadPromise = null;
                    resolve(image);
                };
                image.onerror = () => {
                    tryLoad(index + 1);
                };
                image.src = this.resolveAssetUrl(candidates[index]);
            };

            tryLoad(0);
        });

        return this._brandLogoLoadPromise;
    }

    getVisibleLogoBounds(image) {
        if (!image) {
            return null;
        }

        if (
            this._brandLogoBounds &&
            this._brandLogoBounds.sourceWidth === image.naturalWidth &&
            this._brandLogoBounds.sourceHeight === image.naturalHeight
        ) {
            return this._brandLogoBounds;
        }

        const scratch = document.createElement('canvas');
        scratch.width = image.naturalWidth;
        scratch.height = image.naturalHeight;
        const scratchCtx = scratch.getContext('2d', { willReadFrequently: true });

        if (!scratchCtx) {
            const fallback = {
                x: 0,
                y: 0,
                width: image.naturalWidth,
                height: image.naturalHeight,
                sourceWidth: image.naturalWidth,
                sourceHeight: image.naturalHeight
            };
            this._brandLogoBounds = fallback;
            return fallback;
        }

        scratchCtx.clearRect(0, 0, scratch.width, scratch.height);
        scratchCtx.drawImage(image, 0, 0);
        const pixels = scratchCtx.getImageData(0, 0, scratch.width, scratch.height).data;

        let minX = scratch.width;
        let minY = scratch.height;
        let maxX = -1;
        let maxY = -1;
        let visiblePixelCount = 0;
        let lumaSum = 0;

        for (let y = 0; y < scratch.height; y += 1) {
            for (let x = 0; x < scratch.width; x += 1) {
                const i = (y * scratch.width + x) * 4;
                const red = pixels[i];
                const green = pixels[i + 1];
                const blue = pixels[i + 2];
                const alpha = pixels[i + 3];

                // Works for both transparent logos and opaque logos on near-black backgrounds
                const hasVisibleContent = alpha > 0 && ((red + green + blue) > 20 || alpha < 250);
                if (hasVisibleContent) {
                    if (x < minX) minX = x;
                    if (y < minY) minY = y;
                    if (x > maxX) maxX = x;
                    if (y > maxY) maxY = y;
                    visiblePixelCount += 1;
                    lumaSum += (0.2126 * red) + (0.7152 * green) + (0.0722 * blue);
                }
            }
        }

        const averageLuma = visiblePixelCount > 0 ? (lumaSum / visiblePixelCount) : 0;

        const bounds = maxX >= minX && maxY >= minY
            ? {
                x: minX,
                y: minY,
                width: maxX - minX + 1,
                height: maxY - minY + 1,
                averageLuma,
                sourceWidth: image.naturalWidth,
                sourceHeight: image.naturalHeight
            }
            : {
                x: 0,
                y: 0,
                width: image.naturalWidth,
                height: image.naturalHeight,
                averageLuma,
                sourceWidth: image.naturalWidth,
                sourceHeight: image.naturalHeight
            };

        this._brandLogoBounds = bounds;
        return bounds;
    }

    /**
     * Load Zain Black (900) for canvas text — same file as index.html / homepage.
     */
    async ensureZainFontForScreenshot() {
        if (this._zainFontLoadPromise) {
            return this._zainFontLoadPromise;
        }
        if (typeof FontFace === 'undefined' || !document.fonts) {
            this._zainFontLoadPromise = Promise.resolve(false);
            return this._zainFontLoadPromise;
        }
        this._zainFontLoadPromise = (async () => {
            try {
                if (typeof document !== 'undefined' && document.fonts) {
                    await document.fonts.ready;
                    if (document.fonts.check('900 16px Zain')) {
                        return true;
                    }
                }
            } catch (e) {
                /* fall through */
            }
            try {
                const url = '/chart/fonts/woff2/sykz-y9lm7soOFbqhS23-w.woff2';
                const face = new FontFace('Zain', `url("${url}")`, { style: 'normal', weight: '900' });
                await face.load();
                document.fonts.add(face);
                return true;
            } catch (e) {
                console.warn('📸 Zain font not loaded for screenshot logo; using fallback.', e);
                return false;
            }
        })();
        return this._zainFontLoadPromise;
    }

    async addBrandLogo(canvas, sourceElement = null) {
        if (!canvas) return false;
        if (canvas.__talariaLogoStamped) return true;

        const ctx = canvas.getContext('2d');
        if (!ctx) return false;

        const backgroundColor = this.getScreenshotBackgroundColor(sourceElement || document.getElementById('chart-container'));
        const isDark = !this.isLightColor(backgroundColor);

        // Match index.html .chart-brand: logo-08 (dark) / logo-09 (light), row + Zain wordmark
        const iconSrc = isDark
            ? this.resolveAssetUrl('modules/logo-08.png')
            : this.resolveAssetUrl('modules/logo-09.png');

        const loadImg = (src) => new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
        });

        const [iconImg, zainOk] = await Promise.all([
            loadImg(iconSrc),
            this.ensureZainFontForScreenshot()
        ]);

        if (!iconImg) {
            console.warn('📸 Logo stamp skipped: icon image could not be loaded');
            return false;
        }

        const containerEl = sourceElement || document.getElementById('chart-container');
        const containerRect = containerEl?.getBoundingClientRect();
        const s = (containerRect && containerRect.height > 0)
            ? canvas.height / containerRect.height
            : 2;

        // index.html: .chart-brand { left: 8px; bottom: 36px } — .logo-top { height: 38px } — .logo-bottom { font-size: 22px }
        const leftPad = Math.round(8 * s);
        const bottomPad = Math.round(36 * s);
        const iconH = Math.round(38 * s);
        const gap = Math.round(4 * s);
        const fontSize = Math.round(22 * s);

        const iconW = Math.round((iconImg.naturalWidth / iconImg.naturalHeight) * iconH);
        const iconTopY = canvas.height - bottomPad - iconH;

        const wordmark = 'Talaria-Log';

        ctx.save();
        ctx.globalAlpha = 0.98;

        // Same filter as .brand-lockup img in index.html
        ctx.filter = 'brightness(1.85) saturate(0)';
        ctx.drawImage(iconImg, leftPad, iconTopY, iconW, iconH);
        ctx.restore();

        ctx.save();
        const fontFamily = zainOk ? 'Zain, Roboto, sans-serif' : 'Roboto, "Segoe UI", sans-serif';
        ctx.font = `900 ${fontSize}px ${fontFamily}`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.98)' : 'rgba(19, 23, 34, 0.96)';
        const textX = leftPad + iconW + gap;
        const textY = iconTopY + iconH / 2;
        ctx.fillText(wordmark, textX, textY);
        ctx.restore();

        canvas.__talariaLogoStamped = true;
        return true;
    }

    /**
     * Draw the OHLC info label (symbol, timeframe, O/H/L/C, change) onto the
     * screenshot canvas. Reads values from the live DOM, so no separate data
     * pipeline is needed.
     */
    addOHLCOverlay(canvas, scale = 2) {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const get = (id) => document.getElementById(id)?.textContent?.trim() || '';
        const symbol    = get('chartSymbol');
        const timeframe = get('chartTimeframe');
        const openVal   = get('open');
        const highVal   = get('high');
        const lowVal    = get('low');
        const closeVal  = get('close');
        const change    = get('chartChange');

        if (!symbol && !openVal) return;

        const pad  = Math.round(10 * scale);
        const lineH = Math.round(15 * scale);
        const fs1  = Math.round(11 * scale);   // .ohlc-symbol-block: font-size 11px
        const fs2  = Math.round(9  * scale);   // .ohlc-info base:     font-size 9px
        const fontFace = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

        ctx.save();
        ctx.textBaseline = 'top';

        let y = pad;

        // --- Symbol · Timeframe line (matches .ohlc-symbol-block: font-size 11px, color #ffffff) ---
        if (symbol || timeframe) {
            ctx.font = `400 ${fs1}px ${fontFace}`;
            const symbolText    = symbol || '';
            const separatorText = symbol && timeframe ? ' · ' : '';
            const tfText        = timeframe || '';

            let x = pad;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.fillText(symbolText, x, y);
            x += ctx.measureText(symbolText).width;

            if (separatorText) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.60)';
                ctx.fillText(separatorText, x, y);
                x += ctx.measureText(separatorText).width;
            }

            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.fillText(tfText, x, y);
            y += lineH;
        }

        // --- O H L C  change line (matches .ohlc-stats: font-weight 300, color #ffffff) ---
        if (openVal) {
            ctx.font = `300 ${fs2}px ${fontFace}`;
            // Labels: opacity 0.6 (matches .ohlc-label opacity: 0.6), values: full white
            const labelColor  = 'rgba(255, 255, 255, 0.60)';
            const valueColor  = 'rgba(255, 255, 255, 0.95)';
            const parts = [
                { label: 'O', value: openVal },
                { label: 'H', value: highVal },
                { label: 'L', value: lowVal  },
                { label: 'C', value: closeVal },
            ];
            let x = pad;
            const colGap = Math.round(8 * scale);

            parts.forEach(({ label, value }) => {
                if (!value || value === '—') return;
                ctx.fillStyle = labelColor;
                ctx.fillText(label, x, y);
                x += ctx.measureText(label).width + Math.round(2 * scale);
                ctx.fillStyle = valueColor;
                ctx.fillText(value, x, y);
                x += ctx.measureText(value).width + colGap;
            });

            if (change && change !== '—') {
                const isPos = change.startsWith('+');
                ctx.fillStyle = isPos ? 'rgba(8, 153, 129, 0.92)' : 'rgba(242, 54, 69, 0.92)';
                ctx.fillText(change, x, y);
            }
        }

        ctx.restore();
    }

    /**
     * Show screenshot preview modal with quick actions
     */
    async showScreenshotPreview(canvas) {
        if (!canvas) return;

        // Final guarantee for preview path: stamp logo right before display/export actions
        await this.addBrandLogo(canvas);

        const existingPreview = document.getElementById('chartScreenshotPreviewModal');
        if (existingPreview) existingPreview.remove();

        // Prefer blob URL over PNG dataURL — multichart composites are tens of MB
        // as base64 and stick in the heap until GC after modal close.
        let previewObjectUrl = null;
        const image = document.createElement('img');
        image.alt = 'Chart screenshot preview';
        image.style.cssText = 'max-width:100%; max-height:62vh; border-radius:10px; border:1px solid #22324a; box-shadow: 0 10px 30px rgba(0,0,0,0.35);';
        const assignPreviewSrc = () => {
            if (typeof canvas.toBlob === 'function') {
                canvas.toBlob((blob) => {
                    if (!blob) {
                        image.src = canvas.toDataURL('image/png');
                        return;
                    }
                    previewObjectUrl = URL.createObjectURL(blob);
                    image.src = previewObjectUrl;
                }, 'image/png');
            } else {
                image.src = canvas.toDataURL('image/png');
            }
        };
        assignPreviewSrc();

        const modal = document.createElement('div');
        modal.id = 'chartScreenshotPreviewModal';
        modal.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(2, 6, 16, 0.86);
            backdrop-filter: blur(5px);
            z-index: 100002;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        `;

        const panel = document.createElement('div');
        panel.style.cssText = `
            width: min(960px, 94vw);
            max-height: 92vh;
            background: #0b1220;
            border: 1px solid #253248;
            border-radius: 14px;
            box-shadow: 0 24px 70px rgba(0, 0, 0, 0.45);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        `;

        const header = document.createElement('div');
        header.style.cssText = 'display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-bottom: 1px solid #253248;';
        header.innerHTML = `
            <div style="display:flex; align-items:center; gap:10px; color:#dbe8ff; font-size:14px; font-weight:600;">
                Screenshot preview
            </div>
        `;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = '✕';
        closeBtn.style.cssText = `
            width: 28px;
            height: 28px;
            border-radius: 8px;
            border: 1px solid #2e3c55;
            background: #121d31;
            color: #a9b9d4;
            cursor:default;
        `;
        header.appendChild(closeBtn);

        const imageWrap = document.createElement('div');
        imageWrap.style.cssText = 'padding: 16px; overflow:auto; display:flex; justify-content:center; align-items:center; background:#070d18;';
        imageWrap.appendChild(image);

        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex; justify-content:flex-end; flex-wrap:wrap; gap:10px; padding:14px 16px 16px; border-top:1px solid #253248;';

        const mkBtn = (label, style) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = label;
            btn.style.cssText = style;
            return btn;
        };

        const downloadBtn = mkBtn(
            'Download',
            'padding:10px 14px; border-radius:10px; border:1px solid #2d7cff; background:#1f6feb; color:#ffffff; font-weight:600; cursor:default;'
        );
        const copyBtn = mkBtn(
            'Copy',
            'padding:10px 14px; border-radius:10px; border:1px solid #2e3c55; background:#152136; color:#dbe8ff; font-weight:600; cursor:default;'
        );
        const linkBtn = mkBtn(
            'Copy link',
            'padding:10px 14px; border-radius:10px; border:1px solid #2e3c55; background:#152136; color:#dbe8ff; font-weight:600; cursor:default;'
        );

        actions.appendChild(downloadBtn);
        actions.appendChild(copyBtn);
        actions.appendChild(linkBtn);

        panel.appendChild(header);
        panel.appendChild(imageWrap);
        panel.appendChild(actions);
        modal.appendChild(panel);
        document.body.appendChild(modal);

        const closeModal = () => {
            document.removeEventListener('keydown', handleEsc);
            try {
                if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
            } catch (_) { /* ignore */ }
            previewObjectUrl = null;
            try { image.removeAttribute('src'); } catch (_) { /* ignore */ }
            modal.remove();
        };

        const handleEsc = (e) => {
            if (e.key === 'Escape') closeModal();
        };

        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', handleEsc);

        downloadBtn.addEventListener('click', () => {
            this.downloadImage(canvas);
        });
        copyBtn.addEventListener('click', async () => {
            await this.copyToClipboard(canvas);
        });
        linkBtn.addEventListener('click', async () => {
            await this.copyLink(canvas);
        });
    }
    
    init() {
        this.getBrandLogoImage();
        this.initDropdown();
        this.initKeyboardShortcuts();
    }
    
    /**
     * Initialize dropdown menu
     */
    initDropdown() {
        const screenshotBtn = document.getElementById('screenshotBtn');
        const dropdown = document.getElementById('screenshotDropdownMenu');
        const container = document.getElementById('screenshotDropdownContainer');
        
        if (!screenshotBtn || !dropdown) {
            console.warn('Screenshot dropdown elements not found');
            return;
        }
        
        // Primary behavior: take screenshot and show on-screen preview with actions
        screenshotBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            dropdown.classList.remove('open');
            await this.takeQuickScreenshot('preview');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!container.contains(e.target)) {
                dropdown.classList.remove('open');
            }
        });
        
        // Handle dropdown item clicks
        document.getElementById('screenshotDownload')?.addEventListener('click', () => {
            dropdown.classList.remove('open');
            this.takeQuickScreenshot('download');
        });
        
        document.getElementById('screenshotCopy')?.addEventListener('click', () => {
            dropdown.classList.remove('open');
            this.takeQuickScreenshot('copy');
        });
        
        document.getElementById('screenshotCopyLink')?.addEventListener('click', () => {
            dropdown.classList.remove('open');
            this.takeQuickScreenshot('link');
        });
        
        document.getElementById('screenshotOpenTab')?.addEventListener('click', () => {
            dropdown.classList.remove('open');
            this.takeQuickScreenshot('tab');
        });
    }
    
    /**
     * Initialize keyboard shortcuts
     */
    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // ⌥⌘S - Download image
            if (e.altKey && e.metaKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                this.takeQuickScreenshot('download');
            }
            // ⇧⌘S - Copy image
            else if (e.shiftKey && e.metaKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                this.takeQuickScreenshot('copy');
            }
            // ⌥S - Copy link
            else if (e.altKey && !e.metaKey && !e.shiftKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                this.takeQuickScreenshot('link');
            }
        });
    }
    
    /**
     * Take a quick screenshot with default settings
     */
    _hideUIOverlays() {
        const hidden = [];
        const selectors = [
            '#settingsPanel',
            '.settings-panel',
            '.indicator-settings-panel',
            '.context-menu',
            '.dropdown-menu.open',
            '.tooltip'
        ];
        for (const sel of selectors) {
            document.querySelectorAll(sel).forEach(el => {
                if (el.style.display !== 'none' && el.offsetParent !== null) {
                    hidden.push({ el, display: el.style.display });
                    el.style.display = 'none';
                }
            });
        }
        return hidden;
    }

    _restoreUIOverlays(hidden) {
        for (const { el, display } of hidden) {
            el.style.display = display;
        }
    }

    async takeQuickScreenshot(action = 'download') {
        // Close settings panel if open and wait for its slide-out animation (280ms)
        const settingsPanel = document.getElementById('settingsPanel');
        const settingsWasOpen = settingsPanel?.classList.contains('open');
        if (settingsWasOpen && typeof window.closePanel === 'function') {
            window.closePanel();
            await new Promise(resolve => setTimeout(resolve, 310));
        }

        this.flashCapture();

        let hidden = [];
        try {
            // Get the chart container
            let targetElement = document.getElementById('chart-container');
            if (!targetElement) targetElement = document.querySelector('.chart-wrapper');
            if (!targetElement) targetElement = document.querySelector('.container');
            if (!targetElement) targetElement = document.body;

            hidden = this._hideUIOverlays();
            // Use multichart composite when multiple panels are active
            const isMultichart = !!document.querySelector('[data-multichart-grid] iframe');
            let canvas = isMultichart ? await this.captureMultichartComposite(2) : null;
            if (!canvas) canvas = await this.captureCanvasDirect(targetElement, 2);
            this._restoreUIOverlays(hidden);
            hidden = []; // already restored — prevent double-restore in finally
            if (!canvas) throw new Error('Canvas capture returned null');

            // OHLC overlay: composite already stamps per-panel; single-panel needs it here
            if (!isMultichart) this.addOHLCOverlay(canvas, 2);
            this.addWatermark(canvas);
            await this.addBrandLogo(canvas, targetElement);

            if (action === 'preview') {
                await this.showScreenshotPreview(canvas);
                return;
            }
            
            // Handle action
            if (action === 'download') {
                this.downloadImage(canvas);
            } else if (action === 'copy') {
                await this.copyToClipboard(canvas);
            } else if (action === 'link') {
                await this.copyLink(canvas);
            } else if (action === 'tab') {
                this.openInNewTab(canvas);
            }
            
        } catch (error) {
            console.error('Screenshot error:', error);
            this.showNotification('Failed to capture screenshot', 'error');
        } finally {
            // Always restore overlays in case capture threw before manual restore
            this._restoreUIOverlays(hidden);
        }
    }
    
    /**
     * Download image
     */
    downloadImage(canvas) {
        try {
            canvas.toBlob((blob) => {
                if (!blob) {
                    this.showNotification('Failed to create image', 'error');
                    return;
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
                a.href = url;
                a.download = `Talaria-Chart-${timestamp}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 'image/png');
        } catch (e) {
            this.showNotification(
                e && e.name === 'SecurityError'
                    ? 'Screenshot blocked: chart canvas contains cross-origin pixels. Reload the page after updating.'
                    : 'Failed to create image',
                'error'
            );
        }
    }
    
    /**
     * Copy image to clipboard.
     * Falls back to auto-download when the browser blocks clipboard write
     * (clipboard image API requires HTTPS / secure context).
     */
    async copyToClipboard(canvas) {
        let blob;
        try {
            blob = await new Promise((resolve, reject) => {
                try {
                    canvas.toBlob((b) => resolve(b), 'image/png');
                } catch (e) {
                    reject(e);
                }
            });
        } catch (e) {
            this.showNotification(
                e && e.name === 'SecurityError'
                    ? 'Screenshot blocked: cross-origin chart pixels. Reload after updating.'
                    : 'Failed to create image',
                'error'
            );
            return;
        }
        if (!blob) { this.showNotification('Failed to create image', 'error'); return; }

        // Try modern clipboard API (requires HTTPS)
        if (window.isSecureContext && navigator.clipboard && typeof ClipboardItem !== 'undefined') {
            try {
                await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                this.showNotification('Screenshot copied to clipboard!', 'success');
                return;
            } catch (_) { /* fall through */ }
        }

        // Fallback: download the image (HTTP context — clipboard write blocked by browser)
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        a.href = url;
        a.download = `Talaria-Chart-${timestamp}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showNotification('Saved to downloads (clipboard requires HTTPS)', 'warning');
    }
    
    /**
     * Copy image as data URL link
     */
    async copyLink(canvas) {
        try {
            const dataUrl = canvas.toDataURL('image/png');
            const ok = await this.copyText(dataUrl);
            if (ok) {
                this.showNotification('Image link copied!', 'success');
                return;
            }
            window.prompt('Copy this screenshot link:', dataUrl);
            this.showNotification('Copy link opened (clipboard not available)', 'warning');
        } catch (err) {
            console.error('Copy link error:', err);
            this.showNotification('Failed to copy link', 'error');
        }
    }
    
    /**
     * Open screenshot in new tab
     */
    openInNewTab(canvas) {
        const dataUrl = canvas.toDataURL('image/png');
        const newTab = window.open();
        if (newTab) {
            const _bg = (typeof document !== 'undefined' && document.body && document.body.classList.contains('light-mode'))
                ? '#ffffff'
                : '#131722';
            newTab.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Talaria Chart Screenshot</title>
                    <style>
                        body { margin: 0; background: ${_bg}; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
                        img { max-width: 100%; max-height: 100vh; box-shadow: 0 8px 32px rgba(0,0,0,0.4); }
                    </style>
                </head>
                <body>
                    <img src="${dataUrl}" alt="Talaria Chart Screenshot">
                </body>
                </html>
            `);
            newTab.document.close();
            this.showNotification('Screenshot opened in new tab!', 'success');
        } else {
            this.showNotification('Pop-up blocked. Please allow pop-ups.', 'warning');
        }
    }
    
    /**
     * Show screenshot options modal
     */
    showScreenshotOptions() {
        // Remove existing modal if any
        const existingModal = document.getElementById('screenshotModal');
        if (existingModal) existingModal.remove();

        const isLight = typeof document !== 'undefined' && document.body && document.body.classList.contains('light-mode');
        const panelBg = isLight ? '#ffffff' : '#1a1d28';
        const panelBorder = isLight ? 'rgba(0,0,0,0.12)' : '#2a2e39';
        const textTitle = isLight ? '#000000' : '#ffffff';
        const textBody = isLight ? '#000000' : '#d1d4dc';
        const textSecondary = isLight ? '#444444' : '#787b86';
        const textMuted = isLight ? '#64748b' : '#9ca3af';
        const sectionBg = isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.03)';
        const closeBg = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
        const closeBgHover = isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';
        const closeColor = isLight ? '#000000' : '#787b86';
        const closeColorHover = isLight ? '#000000' : '#fff';
        
        const modal = document.createElement('div');
        modal.id = 'screenshotModal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.85);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 100000;
            backdrop-filter: blur(4px);
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: ${panelBg};
            border-radius: 12px;
            padding: 24px;
            max-width: 450px;
            width: 90%;
            box-shadow: 0 20px 60px rgba(0,0,0,0.5);
            border: 1px solid ${panelBorder};
        `;
        
        modalContent.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="color: ${textTitle}; margin: 0; font-size: 18px; display: flex; align-items: center; gap: 8px;">
                    📸 Take Screenshot
                </h3>
                <button id="closeScreenshotModal" style="
                    background: ${closeBg};
                    border: 1px solid ${panelBorder};
                    color: ${closeColor};
                    font-size: 20px;
                    cursor: default;
                    padding: 4px 8px;
                    border-radius: 6px;
                    transition: all 0.2s;
                " onmouseover="this.style.background='${closeBgHover}'; this.style.color='${closeColorHover}';" 
                   onmouseout="this.style.background='${closeBg}'; this.style.color='${closeColor}';">×</button>
            </div>
            
            <!-- Screenshot Options -->
            <div style="margin-bottom: 24px;">
                <div style="color: ${textSecondary}; font-size: 12px; margin-bottom: 12px; font-weight: 600;">Screenshot Options</div>
                
                <!-- Include Elements -->
                <div style="background: ${sectionBg}; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
                    <div style="color: ${textMuted}; font-size: 11px; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Include in Screenshot</div>
                    
                    <label style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; cursor: default;">
                        <input type="checkbox" id="includeToolbar" checked style="width: 16px; height: 16px; cursor: default;">
                        <span style="color: ${textBody}; font-size: 13px;">Toolbar</span>
                    </label>
                    
                    <label style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; cursor: default;">
                        <input type="checkbox" id="includeSidebar" style="width: 16px; height: 16px; cursor: default;">
                        <span style="color: ${textBody}; font-size: 13px;">Sidebars</span>
                    </label>
                    
                    <label style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; cursor: default;">
                        <input type="checkbox" id="includeDrawings" checked style="width: 16px; height: 16px; cursor: default;">
                        <span style="color: ${textBody}; font-size: 13px;">Drawings & Indicators</span>
                    </label>
                    
                    <label style="display: flex; align-items: center; gap: 10px; cursor: default;">
                        <input type="checkbox" id="includeWatermark" checked style="width: 16px; height: 16px; cursor: default;">
                        <span style="color: ${textBody}; font-size: 13px;">Watermark (Talaria Chart)</span>
                    </label>
                </div>
                
                <!-- Image Format -->
                <div style="background: ${sectionBg}; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
                    <div style="color: ${textMuted}; font-size: 11px; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Image Format</div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                        <label style="display: flex; align-items: center; gap: 8px; cursor: default;">
                            <input type="radio" name="imageFormat" value="png" checked style="cursor: default;">
                            <span style="color: ${textBody}; font-size: 13px;">PNG</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 8px; cursor: default;">
                            <input type="radio" name="imageFormat" value="jpg" style="cursor: default;">
                            <span style="color: ${textBody}; font-size: 13px;">JPG</span>
                        </label>
                    </div>
                </div>
                
                <!-- Quality (for JPG) -->
                <div id="qualitySection" style="background: ${sectionBg}; border-radius: 8px; padding: 16px; display: none;">
                    <div style="color: ${textMuted}; font-size: 11px; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Image Quality</div>
                    <input type="range" id="imageQuality" min="0.5" max="1.0" step="0.1" value="0.9" style="width: 100%; cursor:default;">
                    <div style="display: flex; justify-content: space-between; margin-top: 6px;">
                        <span style="color: ${textSecondary}; font-size: 11px;">Lower</span>
                        <span id="qualityValue" style="color: #a78bfa; font-size: 11px; font-weight: 600;">90%</span>
                        <span style="color: ${textSecondary}; font-size: 11px;">Higher</span>
                    </div>
                </div>
            </div>
            
            <!-- Action Buttons -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <button id="copyToClipboard" style="
                    padding: 12px;
                    background: rgba(59,130,246,0.15);
                    color: #60a5fa;
                    border: 1px solid rgba(59,130,246,0.3);
                    border-radius: 8px;
                    font-size: 13px;
                    font-weight: 600;
                    cursor:default;
                    transition: all 0.2s;
                " onmouseover="this.style.background='rgba(59,130,246,0.25)';" 
                   onmouseout="this.style.background='rgba(59,130,246,0.15)';">
                    📋 Copy
                </button>
                <button id="downloadScreenshot" style="
                    padding: 12px;
                    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
                    color: #fff;
                    border: none;
                    border-radius: 8px;
                    font-size: 13px;
                    font-weight: 700;
                    cursor:default;
                    box-shadow: 0 4px 12px rgba(124,58,237,0.3);
                    transition: all 0.2s;
                " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 16px rgba(124,58,237,0.4)';" 
                   onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(124,58,237,0.3)';">
                    💾 Download
                </button>
            </div>
        `;
        
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // Event listeners
        document.getElementById('closeScreenshotModal').onclick = () => modal.remove();
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        
        // Format change listener
        const formatRadios = document.querySelectorAll('input[name="imageFormat"]');
        const qualitySection = document.getElementById('qualitySection');
        formatRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                qualitySection.style.display = e.target.value === 'jpg' ? 'block' : 'none';
            });
        });
        
        // Quality slider
        const qualitySlider = document.getElementById('imageQuality');
        const qualityValue = document.getElementById('qualityValue');
        qualitySlider.addEventListener('input', (e) => {
            qualityValue.textContent = Math.round(e.target.value * 100) + '%';
        });
        
        // Download button
        document.getElementById('downloadScreenshot').onclick = () => this.takeScreenshot('download');
        
        // Copy button
        document.getElementById('copyToClipboard').onclick = () => this.takeScreenshot('copy');
    }
    
    _readLegacyModalScreenshotOptions() {
        return {
            includeToolbar: document.getElementById('includeToolbar')?.checked ?? true,
            includeSidebar: document.getElementById('includeSidebar')?.checked ?? false,
            includeDrawings: document.getElementById('includeDrawings')?.checked ?? true,
            includeWatermark: document.getElementById('includeWatermark')?.checked ?? true,
            format: document.querySelector('input[name="imageFormat"]:checked')?.value ?? 'png',
            quality: parseFloat(document.getElementById('imageQuality')?.value ?? 0.9),
        };
    }

    /**
     * Capture chart without opening the legacy #screenshotModal DOM (e.g. V9 React panel calls this).
     * @param {'download'|'copy'} action
     * @param {object} rawOpts
     * @param {boolean} [rawOpts.flash=true]
     * @param {boolean} [rawOpts.removeLegacyModal=false] remove legacy modal before capture
     */
    async takeScreenshotFromOptions(action = 'download', rawOpts = {}) {
        const {
            flash = true,
            removeLegacyModal = false,
            includeToolbar = true,
            includeSidebar = false,
            includeWatermark = true,
            format = 'png',
            quality = 0.9,
        } = rawOpts;

        if (flash) {
            this.flashCapture();
        }

        try {
            if (removeLegacyModal) {
                document.getElementById('screenshotModal')?.remove();
                await new Promise((resolve) => setTimeout(resolve, 50));
            }

            // Get the chart container
            let targetElement = document.getElementById('chart-container');
            if (!targetElement) targetElement = document.querySelector('.chart-wrapper');
            if (!targetElement) targetElement = document.querySelector('.container');
            if (!targetElement) targetElement = document.body;
            
            // Temporarily hide/show elements based on options
            const toolbar = document.querySelector('.toolbar');
            const leftSidebar = document.querySelector('.left-sidebar-panel');
            const rightSidebar = document.querySelector('.right-sidebar-panel');
            const iconBar = document.querySelector('.icon-bar');
            
            const originalStyles = new Map();
            
            if (!includeToolbar && toolbar) {
                originalStyles.set(toolbar, toolbar.style.display);
                toolbar.style.display = 'none';
            }
            if (!includeSidebar) {
                if (leftSidebar) {
                    originalStyles.set(leftSidebar, leftSidebar.style.display);
                    leftSidebar.style.display = 'none';
                }
                if (rightSidebar) {
                    originalStyles.set(rightSidebar, rightSidebar.style.display);
                    rightSidebar.style.display = 'none';
                }
                if (iconBar) {
                    originalStyles.set(iconBar, iconBar.style.display);
                    iconBar.style.display = 'none';
                }
            }
            
            let hiddenOverlays = [];
            let canvas = null;
            let isMultichart = false;
            try {
                hiddenOverlays = this._hideUIOverlays();
                isMultichart = !!document.querySelector('[data-multichart-grid] iframe');
                canvas = isMultichart ? await this.captureMultichartComposite(2) : null;
                if (!canvas) canvas = await this.captureCanvasDirect(targetElement, 2);
            } finally {
                this._restoreUIOverlays(hiddenOverlays);
                originalStyles.forEach((originalDisplay, element) => {
                    element.style.display = originalDisplay;
                });
            }
            if (!canvas) throw new Error('Canvas capture returned null');

            if (!isMultichart) this.addOHLCOverlay(canvas, 2);
            if (includeWatermark) {
                this.addWatermark(canvas);
            }
            await this.addBrandLogo(canvas, targetElement);
            
            // Convert to desired format
            const imageType = format === 'jpg' ? 'image/jpeg' : 'image/png';
            const imageQuality = format === 'jpg' ? quality : undefined;
            
            if (action === 'blob' || action === 'file') {
                // Return a Blob/File for callers that attach screenshots (support chat, etc.).
                const blob = await new Promise((resolve, reject) => {
                    try {
                        canvas.toBlob(
                            (b) => resolve(b),
                            imageType,
                            imageQuality
                        );
                    } catch (e) {
                        reject(e);
                    }
                });
                if (!blob) throw new Error('Failed to create image');
                if (action === 'file') {
                    const ext = format === 'jpg' ? 'jpg' : 'png';
                    return new File([blob], `Talaria-Chart-${Date.now()}.${ext}`, {
                        type: blob.type || imageType,
                    });
                }
                return blob;
            } else if (action === 'download') {
                const blob = await new Promise((resolve, reject) => {
                    try {
                        canvas.toBlob(
                            (b) => resolve(b),
                            imageType,
                            imageQuality
                        );
                    } catch (e) {
                        reject(e);
                    }
                });
                if (!blob) {
                    this.showNotification('Failed to create image', 'error');
                } else {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
                    a.href = url;
                    a.download = `Talaria-Chart-${timestamp}.${format}`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    this.showNotification('Screenshot saved!', 'success');
                }
            } else if (action === 'copy') {
                const blob = await new Promise((resolve, reject) => {
                    try {
                        canvas.toBlob((b) => resolve(b), 'image/png');
                    } catch (e) {
                        reject(e);
                    }
                });
                if (!blob) {
                    this.showNotification('Failed to create image', 'error');
                } else {
                    try {
                        const clipboardItem = new ClipboardItem({ 'image/png': blob });
                        await navigator.clipboard.write([clipboardItem]);
                        this.showNotification('Screenshot copied to clipboard!', 'success');
                    } catch (err) {
                        console.error('Failed to copy:', err);
                        this.showNotification('Clipboard not supported, downloading instead...', 'warning');
                        setTimeout(() => {
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `Talaria-Chart-${Date.now()}.png`;
                            a.click();
                            URL.revokeObjectURL(url);
                        }, 500);
                    }
                }
            }
        } catch (error) {
            console.error('❌ Screenshot error:', error);
            const isTaint =
                (error && error.name === 'SecurityError') ||
                (error && /taint|insecure|not read|not export/i.test(String(error.message || '')));
            this.showNotification(
                isTaint
                    ? 'Screenshot blocked: the chart had cross-origin pixels (often economic-calendar flag images). Reload the page to load flags in CORS-safe mode, or use the chart without those markers.'
                    : 'Screenshot failed: ' + (error && error.message ? error.message : String(error)),
                'error'
            );
        }
    }

    /**
     * Legacy modal: options from #screenshotModal form fields.
     */
    async takeScreenshot(action = 'download') {
        const opts = this._readLegacyModalScreenshotOptions();
        return this.takeScreenshotFromOptions(action, {
            ...opts,
            flash: true,
            removeLegacyModal: true,
        });
    }
    
    /**
     * Add watermark to canvas
     */
    addWatermark(canvas) {
        const ctx = canvas.getContext('2d');
        const watermarkText = 'Talaria Chart Pro';
        const fontSize = Math.max(14, canvas.width * 0.015);
        
        ctx.font = `${fontSize}px Roboto, sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        
        const padding = 20;
        ctx.fillText(watermarkText, canvas.width - padding, canvas.height - padding);
    }
    
    /**
     * Fast canvas compositing — replaces html2canvas entirely.
     * Reads pixels directly from existing <canvas> elements and serialises
     * any <svg> overlays (drawings). No DOM cloning, no CDN download.
     * @param {Element} container  Root element to capture
     * @param {number}  scale      Output pixel ratio (default 2 for retina)
     */
    async captureCanvasDirect(container, scale = 2) {
        if (!container) return null;

        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;

        const out = document.createElement('canvas');
        out.width  = Math.round(rect.width  * scale);
        out.height = Math.round(rect.height * scale);
        const ctx = out.getContext('2d');
        if (!ctx) return null;

        // Background
        ctx.fillStyle = this.getScreenshotBackgroundColor(container) || '#050028';
        ctx.fillRect(0, 0, out.width, out.height);

        // Helper: map an element's bounding rect onto the output canvas
        const place = (el) => {
            const r = el.getBoundingClientRect();
            return {
                x: (r.left - rect.left) * scale,
                y: (r.top  - rect.top)  * scale,
                w: r.width  * scale,
                h: r.height * scale
            };
        };

        // 1. Draw every <canvas> in DOM order (chart + panels)
        for (const c of container.querySelectorAll('canvas')) {
            if (!c.width || !c.height) continue;
            const s = window.getComputedStyle(c);
            if (s.display === 'none' || s.visibility === 'hidden') continue;
            const { x, y, w, h } = place(c);
            if (w > 0 && h > 0) ctx.drawImage(c, x, y, w, h);
        }

        // 2. Render SVG drawing overlays on top
        for (const svg of container.querySelectorAll('svg')) {
            const s = window.getComputedStyle(svg);
            if (s.display === 'none' || s.visibility === 'hidden') continue;
            const svgRect = svg.getBoundingClientRect();
            if (!svgRect.width || !svgRect.height) continue;
            try {
                const clone = svg.cloneNode(true);
                clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
                clone.setAttribute('width',  String(svgRect.width));
                clone.setAttribute('height', String(svgRect.height));
                if (!clone.getAttribute('viewBox')) {
                    clone.setAttribute('viewBox', `0 0 ${svgRect.width} ${svgRect.height}`);
                }
                const blob = new Blob([new XMLSerializer().serializeToString(clone)],
                                      { type: 'image/svg+xml' });
                const url  = URL.createObjectURL(blob);
                await new Promise((resolve) => {
                    const img = new Image();
                    img.onload = () => {
                        const { x, y, w, h } = place(svg);
                        if (w > 0 && h > 0) ctx.drawImage(img, x, y, w, h);
                        URL.revokeObjectURL(url);
                        resolve();
                    };
                    img.onerror = () => { URL.revokeObjectURL(url); resolve(); };
                    img.src = url;
                });
            } catch (_) { /* ignore per-SVG errors */ }
        }

        return out;
    }

    /**
     * Capture ALL multichart panels (host + iframes) as a single composite
     * canvas matching the on-screen grid layout. Host tile A is captured from
     * #chartWrapper (positioned over its cell); iframe tiles from their own
     * chart-container. Falls back to null when multichart is not active.
     */
    async captureMultichartComposite(scale = 2) {
        const gridEl = document.querySelector('[data-multichart-grid]');
        if (!gridEl) return null;
        const iframes = gridEl.querySelectorAll('iframe');
        if (!iframes.length) return null;

        const gridRect = gridEl.getBoundingClientRect();
        if (!gridRect.width || !gridRect.height) return null;

        const cells = [];
        for (const cell of gridEl.querySelectorAll('[data-panel-id]')) {
            const r = cell.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            const isHost = cell.hasAttribute('data-multichart-host-cell');
            const iframe = isHost ? null : cell.querySelector('iframe');
            cells.push({ el: cell, r, isHost, iframe });
        }
        if (!cells.length) return null;

        const out = document.createElement('canvas');
        out.width  = Math.round(gridRect.width  * scale);
        out.height = Math.round(gridRect.height * scale);
        const ctx = out.getContext('2d');
        if (!ctx) return null;

        ctx.fillStyle = this.getScreenshotBackgroundColor(gridEl) || '#050028';
        ctx.fillRect(0, 0, out.width, out.height);

        for (const cell of cells) {
            const dx = (cell.r.left - gridRect.left) * scale;
            const dy = (cell.r.top  - gridRect.top)  * scale;
            const dw = Math.round(cell.r.width  * scale);
            const dh = Math.round(cell.r.height * scale);

            try {
                let container = null;
                let panelDoc  = document;
                if (cell.isHost) {
                    // Host chart lives in #chartWrapper (sibling overlay), NOT
                    // inside the empty host grid cell. Capturing chart-container
                    // pulls the full multichart bbox into one tile and leaves
                    // a black void beside iframe panels in the composite.
                    container = document.getElementById('chartWrapper')
                        || document.querySelector('.chart-wrapper');
                } else if (cell.iframe) {
                    panelDoc = cell.iframe.contentDocument
                        || (cell.iframe.contentWindow && cell.iframe.contentWindow.document);
                    container = panelDoc && (
                        panelDoc.getElementById('chart-container')
                        || panelDoc.querySelector('.chart-wrapper')
                    );
                }
                if (!container) continue;

                const panelCanvas = await this.captureCanvasDirect(container, scale);
                if (!panelCanvas) continue;

                this._addOHLCOverlayFromDoc(panelCanvas, panelDoc, scale);
                ctx.drawImage(panelCanvas, dx, dy, dw, dh);
            } catch (e) {
                console.warn('[screenshot] panel capture failed:', e && e.message);
            }
        }

        return out;
    }

    /**
     * Draw OHLC symbol/timeframe + O H L C values onto a canvas,
     * reading text from the given document (main doc or iframe doc).
     */
    _addOHLCOverlayFromDoc(canvas, doc, scale = 2) {
        if (!canvas || !doc) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const get = (id) => {
            const el = doc.getElementById(id);
            return el ? (el.textContent || '').trim() : '';
        };
        const symbol    = get('chartSymbol');
        const timeframe = get('chartTimeframe');
        const openVal   = get('open');
        const highVal   = get('high');
        const lowVal    = get('low');
        const closeVal  = get('close');
        const change    = get('chartChange');

        if (!symbol && !openVal) return;

        const pad   = Math.round(10 * scale);
        const lineH = Math.round(15 * scale);
        const fs1   = Math.round(11 * scale);
        const fs2   = Math.round(9  * scale);
        const ff    = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

        ctx.save();
        ctx.textBaseline = 'top';
        let y = pad;

        if (symbol || timeframe) {
            ctx.font = `400 ${fs1}px ${ff}`;
            let x = pad;
            ctx.fillStyle = 'rgba(255,255,255,0.95)';
            ctx.fillText(symbol || '', x, y);
            x += ctx.measureText(symbol || '').width;
            if (symbol && timeframe) {
                ctx.fillStyle = 'rgba(255,255,255,0.60)';
                ctx.fillText(' · ', x, y);
                x += ctx.measureText(' · ').width;
            }
            ctx.fillStyle = 'rgba(255,255,255,0.95)';
            ctx.fillText(timeframe || '', x, y);
            y += lineH;
        }
        if (openVal) {
            ctx.font = `300 ${fs2}px ${ff}`;
            let x = pad;
            const colGap = Math.round(8 * scale);
            for (const { label, value } of [
                { label: 'O', value: openVal }, { label: 'H', value: highVal },
                { label: 'L', value: lowVal  }, { label: 'C', value: closeVal },
            ]) {
                if (!value || value === '—') continue;
                ctx.fillStyle = 'rgba(255,255,255,0.60)';
                ctx.fillText(label, x, y);
                x += ctx.measureText(label).width + Math.round(2 * scale);
                ctx.fillStyle = 'rgba(255,255,255,0.95)';
                ctx.fillText(value, x, y);
                x += ctx.measureText(value).width + colGap;
            }
            if (change && change !== '—') {
                ctx.fillStyle = change.startsWith('+')
                    ? 'rgba(8,153,129,0.92)' : 'rgba(242,54,69,0.92)';
                ctx.fillText(change, x, y);
            }
        }
        ctx.restore();
    }

    /**
     * Capture screenshot silently (for auto-capture on trade execution)
     * Returns base64 data URL.
     * P10: when screenshot cap is ON, use a lighter scale/quality for auto trade
     * shots (manual export paths keep their own high-res settings).
     * Kill-switch: window.__TALARIA_DISABLE_M19_SCREENSHOT_CAP_V1 = true
     */
    async captureChartSnapshot() {
        try {
            let chartContainer = document.getElementById('chart-container');
            if (!chartContainer) chartContainer = document.querySelector('.chart-wrapper');
            if (!chartContainer) chartContainer = document.body;

            const shotCapOn = typeof window === 'undefined'
                || window.__TALARIA_DISABLE_M19_SCREENSHOT_CAP_V1 !== true;
            // Auto trade shots: lighter when cap ON; manual export uses other APIs.
            const scale = shotCapOn ? 0.75 : 1;
            const jpegQuality = shotCapOn ? 0.55 : 0.7;
            const isMultichart = !!document.querySelector('[data-multichart-grid] iframe')
                || !!document.querySelector('[data-multichart-grid] .mc-panel');
            let fromComposite = false;
            let canvas = null;
            if (isMultichart) {
                canvas = await this.captureMultichartComposite(scale);
                if (canvas) fromComposite = true;
            }
            if (!canvas) canvas = await this.captureCanvasDirect(chartContainer, scale);
            if (!canvas) return null;

            // Symbol + OHLC live in DOM (#chartSymbol, #open, …), not on the WebGL canvas.
            // captureMultichartComposite already stamps each panel; single capture (incl. multichart fallback) needs it here.
            if (!fromComposite) this.addOHLCOverlay(canvas, scale);

            // Add subtle watermark
            this.addWatermark(canvas);
            await this.addBrandLogo(canvas, chartContainer);
            
            // Convert to base64 with compression
            let dataUrl = null;
            try {
                dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
                } catch (err) {
                console.error('❌ toDataURL failed:', err.message);
                // Try PNG fallback
                try {
                    dataUrl = canvas.toDataURL('image/png');
                        } catch (err2) {
                    console.error('❌ PNG fallback also failed:', err2.message);
                    return null;
                }
            }
            
            // Verify it's a valid data URL
            if (!dataUrl || !dataUrl.startsWith('data:image')) {
                console.error('❌ Invalid data URL generated');
                console.error('   dataUrl:', dataUrl ? dataUrl.substring(0, 50) : 'null');
                return null;
            }
            
            return dataUrl;
            
        } catch (error) {
            console.error('❌ Failed to capture snapshot:', error);
            return null;
        }
    }
    
    getScreenshotBackgroundColor(element) {
        if (this.chart?.chartSettings?.backgroundColor) {
            return this.chart.chartSettings.backgroundColor;
        }
        if (!element) {
            return '#ffffff';
        }
        const computedStyle = window.getComputedStyle(element);
        const backgroundColor = computedStyle?.backgroundColor;
        if (backgroundColor && backgroundColor !== 'rgba(0, 0, 0, 0)' && backgroundColor !== 'transparent') {
            return backgroundColor;
        }
        return '#ffffff';
    }
    
    /**
     * Show notification at top-right
     */
    showNotification(message, type = 'info') {
        if (typeof window !== 'undefined' && window.__TalariaToastStack) {
            const safeType = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';
            window.__TalariaToastStack.show(String(message != null ? message : ''), { type: safeType, duration: 2500 });
            return;
        }
        const existing = document.querySelector('.screenshot-notification');
        if (existing) existing.remove();

        const safeTypeLegacy = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';
        const accent = {
            success: '#22c55e',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        }[safeTypeLegacy];
        
        const notification = document.createElement('div');
        notification.className = 'screenshot-notification chart-toast-tooltip';
        notification.style.cssText = `
            position: fixed;
            top: 16px;
            right: 16px;
            transform: translateX(20px);
            background: rgba(42, 46, 57, 0.95);
            color: #ffffff;
            padding: 7px 11px;
            border-radius: 4px;
            font-size: 11px;
            line-height: 14px;
            font-weight: 600;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
            z-index: 100001;
            opacity: 0;
            transition: opacity 0.3s ease, transform 0.3s ease;
            white-space: normal;
            word-break: break-word;
            max-width: 340px;
            border: 1px solid #363a45;
            border-left: 3px solid ${accent};
            box-sizing: border-box;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Animate in
        requestAnimationFrame(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        });
        
        // Animate out and remove
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(20px)';
            setTimeout(() => notification.remove(), 300);
        }, 2500);
    }
}

function initScreenshotManager() {
    if (window.chart) {
        window.screenshotManager = new ScreenshotManager(window.chart);
        return true;
    }
    return false;
}

if (!initScreenshotManager()) {
    document.addEventListener('DOMContentLoaded', () => {
        if (!initScreenshotManager()) {
            window.addEventListener('load', () => {
                setTimeout(initScreenshotManager, 500);
            });
        }
    });
}
