// theme.js - Theme, font, decorations, and slider management

import { SETTINGS_KEYS, FONT_CONFIG, CUSTOM_FONTS, state } from './config.js';

// ==================== Theme Management ====================

export function loadTheme() {
    const savedTheme = localStorage.getItem(SETTINGS_KEYS.THEME);
    state.currentTheme = savedTheme || 'renaissance';
    applyTheme(state.currentTheme);
    loadTitleFont();
}

export function applyTheme(theme) {
    state.currentTheme = theme;
    const themeStylesheet = document.getElementById('themeStylesheet');
    themeStylesheet.href = `./css/theme-${theme}.css`;
    
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
        themeSelect.value = theme;
    }
    
    updateDecorationsLabel();
    removeDecorations();
    createDecorations();
    removeSlider();
    createSlider();
    populateFontSelector();
    
    const savedFont = localStorage.getItem(SETTINGS_KEYS.TITLE_FONT);
    if (!savedFont) {
        const defaultFont = FONT_CONFIG[theme].default;
        applyTitleFont(defaultFont);
    }
    
    localStorage.setItem(SETTINGS_KEYS.THEME, theme);
}

// ==================== Font Management ====================

export function loadCustomFonts() {
    let fontStyle = document.getElementById('custom-fonts-style');
    if (!fontStyle) {
        fontStyle = document.createElement('style');
        fontStyle.id = 'custom-fonts-style';
        document.head.appendChild(fontStyle);
    }

    let fontFaceRules = '';
    CUSTOM_FONTS.forEach(font => {
        fontFaceRules += `
            @font-face {
                font-family: '${font.name}';
                src: url('fonts/${font.folder}/${font.file}') format('truetype');
                font-weight: normal;
                font-style: normal;
                font-display: swap;
            }
        `;
    });

    fontStyle.textContent = fontFaceRules;
}

export function populateFontSelector() {
    const fontSelect = document.getElementById('fontSelect');
    if (!fontSelect) return;

    fontSelect.innerHTML = '';
    const defaultFont = FONT_CONFIG[state.currentTheme].default;

    // Default fonts group
    const defaultGroup = document.createElement('optgroup');
    defaultGroup.label = 'Theme Defaults';

    const renaissanceOption = document.createElement('option');
    renaissanceOption.value = 'Cinzel';
    renaissanceOption.textContent = 'Cinzel';
    renaissanceOption.style.fontFamily = 'Cinzel, serif';
    if (defaultFont === 'Cinzel') {
        renaissanceOption.classList.add('default-font');
        renaissanceOption.textContent += ' (Default)';
    }
    defaultGroup.appendChild(renaissanceOption);

    const southwestOption = document.createElement('option');
    southwestOption.value = 'Rye';
    southwestOption.textContent = 'Rye';
    southwestOption.style.fontFamily = 'Rye, serif';
    if (defaultFont === 'Rye') {
        southwestOption.classList.add('default-font');
        southwestOption.textContent += ' (Default)';
    }
    defaultGroup.appendChild(southwestOption);

    fontSelect.appendChild(defaultGroup);

    // Custom fonts group
    if (CUSTOM_FONTS.length > 0) {
        const customGroup = document.createElement('optgroup');
        customGroup.label = 'Custom Fonts';

        CUSTOM_FONTS.forEach(font => {
            const option = document.createElement('option');
            option.value = font.name;
            option.textContent = font.name;
            option.style.fontFamily = `'${font.name}', sans-serif`;
            customGroup.appendChild(option);
        });

        fontSelect.appendChild(customGroup);
    }

    // Web fonts group
    const webGroup = document.createElement('optgroup');
    webGroup.label = 'Web Fonts';

    const webFonts = [
        { value: 'Crimson Text', display: 'Crimson Text' },
        { value: 'Smooch Sans', display: 'Smooch Sans' }
    ];

    webFonts.forEach(font => {
        const option = document.createElement('option');
        option.value = font.value;
        option.textContent = font.display;
        option.style.fontFamily = `'${font.value}', sans-serif`;
        webGroup.appendChild(option);
    });

    fontSelect.appendChild(webGroup);

    const savedFont = localStorage.getItem(SETTINGS_KEYS.TITLE_FONT);
    if (savedFont) {
        fontSelect.value = savedFont;
        applyTitleFont(savedFont);
    } else {
        fontSelect.value = defaultFont;
    }
}

export function applyTitleFont(fontName) {
    const title = document.getElementById('pageTitle');
    if (title && fontName) {
        title.style.fontFamily = `'${fontName}', serif`;
        localStorage.setItem(SETTINGS_KEYS.TITLE_FONT, fontName);
    }
}

export function loadTitleFont() {
    const savedFont = localStorage.getItem(SETTINGS_KEYS.TITLE_FONT);
    if (savedFont) {
        applyTitleFont(savedFont);
    } else {
        const defaultFont = FONT_CONFIG[state.currentTheme].default;
        applyTitleFont(defaultFont);
    }
}

// ==================== Decorations Management ====================

export function updateDecorationsLabel() {
    const label = document.getElementById('decorationsLabel');
    if (label) {
        label.textContent = state.currentTheme === 'southwest' ? 'Skulls' : 'Torches';
    }
}

export function createDecorations() {
    const decorationPositions = ['left', 'right'];
    const showDecorations = localStorage.getItem(SETTINGS_KEYS.SHOW_DECORATIONS);
    const shouldShow = showDecorations === null || showDecorations === 'true';
    
    decorationPositions.forEach(position => {
        const decoration = document.createElement('div');
        decoration.className = `decoration-sconce ${position}`;
        decoration.dataset.decoration = 'true';
        
        if (!shouldShow) {
            decoration.style.display = 'none';
        }
        
        document.body.appendChild(decoration);
    });
}

export function removeDecorations() {
    const decorations = document.querySelectorAll('[data-decoration="true"]');
    decorations.forEach(decoration => decoration.remove());
}

// ==================== Slider Management ====================

export function createSlider() {
    const rulesPanel = document.querySelector('.rules-panel');
    if (!rulesPanel) return;
    
    const anchor = document.createElement('div');
    anchor.className = 'slider-anchor';
    anchor.dataset.slider = 'true';
    rulesPanel.appendChild(anchor);
    
    const slider = document.createElement('div');
    slider.className = 'theme-slider';
    slider.dataset.slider = 'true';
    slider.innerHTML = `
        <div class="slider-string"></div>
        <div class="slider-handle" style="top: 50%;"></div>
        <div class="slider-tooltip">Size</div>
    `;
    
    rulesPanel.appendChild(slider);
    
    const handle = slider.querySelector('.slider-handle');
    const sliderString = slider.querySelector('.slider-string');
    const track = slider;
    let isDragging = false;
    let currentPosition = 50;
    
    function updateSliderString(percentage) {
        const trackRect = track.getBoundingClientRect();
        const handleTop = (percentage / 100) * trackRect.height;
        sliderString.style.height = (handleTop - 20) + 'px';
    }
    
    const savedSize = localStorage.getItem('rules_text_size');
    if (savedSize) {
        currentPosition = parseFloat(savedSize);
        handle.style.top = currentPosition + '%';
        updateSliderString(currentPosition);
        applyRulesTextSize(currentPosition);
    } else {
        updateSliderString(50);
    }
    
    handle.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', endDrag);
    handle.addEventListener('touchstart', startDrag, { passive: false });
    document.addEventListener('touchmove', drag, { passive: false });
    document.addEventListener('touchend', endDrag);
    
    function startDrag(e) {
        e.preventDefault();
        isDragging = true;
        handle.style.cursor = 'grabbing';
    }
    
    function drag(e) {
        if (!isDragging) return;
        
        e.preventDefault();
        const rect = track.getBoundingClientRect();
        let y;
        
        if (e.type === 'touchmove') {
            y = e.touches[0].clientY - rect.top;
        } else {
            y = e.clientY - rect.top;
        }
        
        let percentage = (y / rect.height) * 100;
        percentage = Math.max(0, Math.min(100, percentage));
        
        currentPosition = percentage;
        handle.style.top = percentage + '%';
        updateSliderString(percentage);
        applyRulesTextSize(percentage);
    }
    
    function endDrag() {
        if (isDragging) {
            isDragging = false;
            handle.style.cursor = 'grab';
            localStorage.setItem('rules_text_size', currentPosition);
        }
    }
}

export function removeSlider() {
    const sliders = document.querySelectorAll('[data-slider="true"]');
    sliders.forEach(slider => slider.remove());
}

export function applyRulesTextSize(percentage) {
    const rulesList = document.getElementById('rulesList');
    if (!rulesList) return;
    
    const minSize = 0.8;
    const maxSize = 1.8;
    const fontSize = maxSize - (percentage / 100) * (maxSize - minSize);
    
    rulesList.style.fontSize = fontSize + 'rem';
    const counterSize = Math.max(0.6, fontSize * 0.65);
    
    let style = document.getElementById('rules-slider-style');
    if (!style) {
        style = document.createElement('style');
        style.id = 'rules-slider-style';
        document.head.appendChild(style);
    }
    
    style.textContent = `
        .rules-list li::before {
            width: ${counterSize * 30}px;
            height: ${counterSize * 30}px;
            font-size: ${counterSize}rem;
        }
        .rules-list li {
            padding-left: ${counterSize * 35}px;
            margin-bottom: ${fontSize * 8}px;
        }
    `;
}