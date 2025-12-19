// config.js - Configuration constants and application state

// Default Configuration
export const DEFAULT_CONFIG = {
    RULES_SHEET_ID: '1sfuSd8UUjkNsmesmlb-QbvlAaef-z8YcRfQmQV5w3TE',
    SCHEDULE_SHEET_ID: '1VSD-jbRZV9ec6dCRb3WaO_UtbhsuJs4XSGIIGqSjCIg',
    SHOP_SHEET_ID: '1Fs1w-LI7zUROpZGahWDYUAWfFDKWLobIcGhkhSbCY0s'
};

// Settings Keys
export const SETTINGS_KEYS = {
    THEME: 'club_theme',
    TITLE: 'club_title',
    TITLE_FONT: 'club_title_font',
    SHOW_SHOP_SIGN: 'show_shop_sign',
    SHOW_SHOP_MENU: 'show_shop_menu',
    SHOW_DECORATIONS: 'show_decorations',
    RULES_SHEET_ID: 'rules_sheet_id',
    SCHEDULE_SHEET_ID: 'schedule_sheet_id',
    SHOP_SHEET_ID: 'shop_sheet_id'
};

// Font Configuration
export const FONT_CONFIG = {
    renaissance: {
        default: 'Cinzel',
        displayName: 'Cinzel'
    },
    southwest: {
        default: 'Rye',
        displayName: 'Rye'
    }
};

// Available custom fonts from the fonts folder
export const CUSTOM_FONTS = [
    { name: 'Airlock', folder: 'airlock', file: 'Airlock.otf' },
    { name: 'Beyond Sky', folder: 'beyond-sky-font', file: 'BeyondSkyTrial-r079.ttf' },
    { name: 'Mantira Sans', folder: 'combine_mantira', file: 'Combine Mantira Sans Demo.otf' },
    { name: 'Mantira Script', folder: 'combine_mantira', file: 'Combine Mantira Script Demo.otf' },
    { name: 'Elektrik', folder: 'elektrik', file: 'Elektrik.otf' },
    { name: 'Gardenia Victorian', folder: 'Gardenia-Victorian-Font', file: 'Gardeniavictorian-v2r9.ttf' },
    { name: 'LS-Leaves-Font', folder: 'LS-Leaves-Font', file: 'Lsleaves-x8Bj.ttf' },
    { name: 'Rolinks', folder: 'rolinks', file: 'RolinksDemo-Regular.otf' },
    { name: 'Starveler', folder: 'starveler', file: 'Starveler.ttf' }
];

// Application State
export const state = {
    currentTheme: 'renaissance',
    shopOpen: false,
    showingShop: false,
    shopItems: [],
    outOfStockItems: new Set(),
    draggedElement: null,
    draggedIndex: null,
    rulesAnimationInterval: null,
    currentRuleIndex: 0,
    isHovering: false,
    highlightTimeout: null
};

// Load settings from localStorage or use defaults
export const CONFIG = {
    RULES_SHEET_ID: localStorage.getItem(SETTINGS_KEYS.RULES_SHEET_ID) || DEFAULT_CONFIG.RULES_SHEET_ID,
    SCHEDULE_SHEET_ID: localStorage.getItem(SETTINGS_KEYS.SCHEDULE_SHEET_ID) || DEFAULT_CONFIG.SCHEDULE_SHEET_ID,
    SHOP_SHEET_ID: localStorage.getItem(SETTINGS_KEYS.SHOP_SHEET_ID) || DEFAULT_CONFIG.SHOP_SHEET_ID
};