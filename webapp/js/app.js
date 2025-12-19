// app.js - Main application initialization and coordination

import { state } from './config.js';
import { loadTheme, loadCustomFonts, populateFontSelector } from './theme.js';
import { loadRules, loadSchedule, loadShopItems, parseTime } from './data.js';
import { 
    displayRules, 
    displaySchedule, 
    displayShopItems, 
    startRulesAnimation,
    toggleView,
    toggleShopStatus,
    initializeSettings,
    initializeEventListeners,
    setupResizeObservers,
    isSettingsOpen
} from './ui.js';

// ==================== Application Initialization ====================

document.addEventListener('DOMContentLoaded', function() {
    loadCustomFonts();
    loadTheme();
    startRulesAnimation();
    
    initializeSettings({
        loadRules: loadAndDisplayRules,
        loadSchedule: loadAndDisplaySchedule,
        loadShop: loadAndDisplayShop
    });
    
    populateFontSelector();
    initializeEventListeners();
    loadAllData();
    
    setInterval(loadAllData, 300000);
    setupResizeObservers();
    initializeKeyboardShortcuts();
});

// ==================== Data Loading & Coordination ====================

function loadAllData() {
    loadAndDisplayRules();
    loadAndDisplaySchedule();
    loadAndDisplayShop();
}

async function loadAndDisplayRules() {
    const rules = await loadRules();
    displayRules(rules);
}

async function loadAndDisplaySchedule() {
    const schedule = await loadSchedule();
    displaySchedule(schedule, parseTime);
}

async function loadAndDisplayShop() {
    state.shopItems = await loadShopItems();
    displayShopItems();
}

// ==================== Keyboard Shortcuts ====================

function initializeKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        if (isSettingsOpen()) {
            return;
        }
        
        if ([32, 37, 38, 39, 40].includes(e.keyCode)) {
            e.preventDefault();
        }
        
        switch(e.keyCode) {
            case 38: // Up arrow
            case 40: // Down arrow
                handleShopStatusToggle();
                break;
                
            case 37: // Left arrow
                handleViewToggleLeft();
                break;
                
            case 39: // Right arrow
                handleViewToggleRight();
                break;
                
            case 32: // Spacebar
                handleSpacebarToggle();
                break;
        }
    });
}

function handleShopStatusToggle() {
    const shopSignVisible = document.getElementById('shopSignContainer').style.display !== 'none';
    if (shopSignVisible) {
        toggleShopStatus();
    }
}

function handleViewToggleLeft() {
    const canToggleView = document.getElementById('toggleSwitch').style.display !== 'none';
    if (canToggleView && state.showingShop) {
        toggleView();
    }
}

function handleViewToggleRight() {
    const canToggleView = document.getElementById('toggleSwitch').style.display !== 'none';
    if (canToggleView && !state.showingShop) {
        toggleView();
    }
}

function handleSpacebarToggle() {
    const shopSignVisible = document.getElementById('shopSignContainer').style.display !== 'none';
    const shopMenuEnabled = document.getElementById('toggleSwitch').style.display !== 'none';
    
    if (!shopSignVisible || !shopMenuEnabled) return;
    
    if (state.shopOpen && state.showingShop) {
        toggleShopStatus();
        toggleView();
    } else if (!state.shopOpen && !state.showingShop) {
        toggleShopStatus();
        toggleView();
    } else {
        if (!state.shopOpen) toggleShopStatus();
        if (!state.showingShop) toggleView();
    }
} 