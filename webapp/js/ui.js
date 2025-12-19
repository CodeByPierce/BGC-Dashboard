/**
 * @file ui.js
 * @brief All UI rendering, interactions, and visual updates
 * @details Handles display and interaction logic for rules, schedule, shop items,
 * settings panel, and responsive text sizing
 */

import { SETTINGS_KEYS, CONFIG, state } from './config.js';
import { applyTheme, populateFontSelector, applyTitleFont, applyRulesTextSize } from './theme.js';

// ==================== Rules Display & Animation ====================

/**
 * @brief Displays rules list and initializes animation
 * @param {Array<Array<string>>} rules - Array of rule arrays where first element is rule text
 * @details Clears existing rules, populates list with new rules, resets animation state,
 * and starts the highlighting animation after a brief delay
 */
export function displayRules(rules) {
    const rulesList = document.getElementById('rulesList');
    rulesList.innerHTML = '';
    
    rules.forEach((rule, index) => {
        if (rule[0] && rule[0].trim()) {
            const li = document.createElement('li');
            li.textContent = rule[0];
            li.dataset.index = index;
            rulesList.appendChild(li);
        }
    });
    
    if (rulesList.children.length === 0) {
        rulesList.innerHTML = '<li class="loading">No rules available</li>';
    }
    
    state.currentRuleIndex = 0;
    state.isHovering = false;
    
    if (state.rulesAnimationInterval) {
        clearInterval(state.rulesAnimationInterval);
        state.rulesAnimationInterval = null;
    }
    if (state.highlightTimeout) {
        clearTimeout(state.highlightTimeout);
        state.highlightTimeout = null;
    }
    
    const allRules = rulesList.querySelectorAll('li');
    allRules.forEach(rule => rule.classList.remove('flame-highlight'));
    
    setTimeout(() => {
        startRulesAnimation();
    }, 100);
    
    setTimeout(adjustRulesTextSize, 200);
}

/**
 * @brief Starts automatic animation cycle for rules highlighting
 * @details Sets up interval-based animation that cycles through rules with flame highlight effect.
 * Pauses animation on hover and resumes on mouse leave. Animation runs every 3 seconds.
 */
export function startRulesAnimation() {
    const rulesList = document.getElementById('rulesList');
    
    if (state.rulesAnimationInterval) {
        clearInterval(state.rulesAnimationInterval);
    }
    
    /**
     * @brief Animates the next rule in sequence
     * @details Skips animation if user is hovering, wraps around at list end
     * @private
     */
    function animateNextRule() {
        if (state.isHovering) return;
        
        const rules = rulesList.querySelectorAll('li:not(.loading)');
        if (rules.length === 0) return;
        
        rules.forEach(rule => rule.classList.remove('flame-highlight'));
        
        if (state.currentRuleIndex >= rules.length || state.currentRuleIndex < 0) {
            state.currentRuleIndex = 0;
        }
        
        if (rules[state.currentRuleIndex]) {
            rules[state.currentRuleIndex].classList.add('flame-highlight');
        }
        
        state.currentRuleIndex = (state.currentRuleIndex + 1) % rules.length;
    }
    
    state.rulesAnimationInterval = setInterval(animateNextRule, 3000);
    setTimeout(animateNextRule, 500);
    
    // Handle hover to pause animation and highlight hovered rule
    rulesList.addEventListener('mouseenter', function(e) {
        if (e.target.tagName === 'LI' && !e.target.classList.contains('loading')) {
            state.isHovering = true;
            
            const rules = rulesList.querySelectorAll('li');
            rules.forEach(rule => rule.classList.remove('flame-highlight'));
            
            e.target.classList.add('flame-highlight');
            
            const allRules = Array.from(rulesList.querySelectorAll('li:not(.loading)'));
            const hoveredIndex = allRules.indexOf(e.target);
            if (hoveredIndex !== -1) {
                state.currentRuleIndex = hoveredIndex;
            }
        }
    }, true);
    
    // Remove highlight when leaving individual rule
    rulesList.addEventListener('mouseleave', function(e) {
        if (e.target.tagName === 'LI') {
            state.isHovering = false;
            e.target.classList.remove('flame-highlight');
        }
    }, true);
    
    // Resume animation when leaving rules list
    rulesList.addEventListener('mouseleave', function() {
        state.isHovering = false;
        const rules = rulesList.querySelectorAll('li');
        rules.forEach(rule => rule.classList.remove('flame-highlight'));
    });
}

// ==================== Schedule Display ====================

/**
 * @brief Displays schedule items with current time highlighting
 * @param {Array<Object>} schedule - Array of schedule objects with start, end, and activity properties
 * @param {Function} parseTime - Function to parse time strings into minutes since midnight
 * @details Renders schedule items, highlights current activity based on time,
 * and adjusts text size after rendering
 */
export function displaySchedule(schedule, parseTime) {
    const container = document.getElementById('scheduleContainer');
    container.innerHTML = '';
    
    if (schedule.length === 0) {
        container.innerHTML = '<div class="loading">No schedule for today</div>';
        return;
    }
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    schedule.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'schedule-item';
        
        const startTime = parseTime(item.start);
        const endTime = parseTime(item.end);
        
        if (currentTime >= startTime && currentTime < endTime) {
            div.classList.add('current');
        }
        
        div.innerHTML = `
            <div class="time-slot">${item.start} - ${item.end}</div>
            <div class="activity">${item.activity}</div>
        `;
        
        container.appendChild(div);
    });
    
    setTimeout(adjustScheduleTextSize, 100);
}

// ==================== Shop Display ====================

/**
 * @brief Displays shop items with drag-and-drop and stock toggle functionality
 * @details Renders shop items from state, applies out-of-stock styling,
 * sets up drag-and-drop handlers, and click handlers for stock toggle
 */
export function displayShopItems() {
    const shopMenu = document.getElementById('shopMenu');
    shopMenu.innerHTML = '';
    
    if (state.shopItems.length === 0) {
        shopMenu.innerHTML = '<div class="loading">No shop items available</div>';
        return;
    }
    
    state.shopItems.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'shop-item';
        div.draggable = true;
        div.dataset.index = index;
        
        if (state.outOfStockItems.has(index)) {
            div.classList.add('out-of-stock');
        }
        
        div.innerHTML = `
            <span class="shop-item-name">${item.name}</span>
            <span class="shop-item-price">${item.price}</span>
            <div class="out-of-stock-overlay">OUT OF STOCK</div>
        `;
        
        div.addEventListener('dragstart', handleDragStart);
        div.addEventListener('dragend', handleDragEnd);
        div.addEventListener('dragover', handleDragOver);
        div.addEventListener('drop', handleDrop);
        div.addEventListener('dragenter', handleDragEnter);
        div.addEventListener('dragleave', handleDragLeave);
        
        div.addEventListener('click', (e) => {
            if (!div.classList.contains('dragging')) {
                toggleItemStock(index);
            }
        });
        
        shopMenu.appendChild(div);
    });
}

// ==================== Shop Status Toggle ====================

/**
 * @brief Toggles shop open/closed status with swing animation
 * @details Updates shop status display, toggles CSS classes for styling,
 * and triggers swing animation that auto-removes after completion
 */
export function toggleShopStatus() {
    state.shopOpen = !state.shopOpen;
    const statusElement = document.getElementById('shopStatus');
    
    statusElement.classList.remove('swinging');
    void statusElement.offsetWidth; // Force reflow
    statusElement.classList.add('swinging');
    
    if (state.shopOpen) {
        statusElement.textContent = 'Shop Open';
        statusElement.classList.remove('closed');
        statusElement.classList.add('open');
    } else {
        statusElement.textContent = 'Shop Closed';
        statusElement.classList.remove('open');
        statusElement.classList.add('closed');
    }
    
    setTimeout(() => {
        statusElement.classList.remove('swinging');
    }, 1200);
}

// ==================== View Toggle ====================

/**
 * @brief Toggles between schedule and shop menu views
 * @details Switches visibility of schedule/shop containers, updates header text,
 * toggles icon states, and adjusts text sizing after view change
 */
export function toggleView() {
    state.showingShop = !state.showingShop;
    const scheduleContainer = document.getElementById('scheduleContainer');
    const shopMenu = document.getElementById('shopMenu');
    const toggleSwitch = document.getElementById('toggleSwitch');
    const headerText = document.getElementById('panelHeaderText');
    const clockIcon = toggleSwitch.querySelector('.clock-icon');
    const cartIcon = toggleSwitch.querySelector('.cart-icon');
    
    if (state.showingShop) {
        scheduleContainer.classList.add('hidden');
        shopMenu.classList.add('visible');
        toggleSwitch.classList.add('shop-mode');
        headerText.textContent = 'Shop Menu';
        clockIcon.classList.remove('active');
        clockIcon.classList.add('inactive');
        cartIcon.classList.remove('inactive');
        cartIcon.classList.add('active');
    } else {
        scheduleContainer.classList.remove('hidden');
        shopMenu.classList.remove('visible');
        toggleSwitch.classList.remove('shop-mode');
        headerText.textContent = 'Schedule';
        clockIcon.classList.remove('inactive');
        clockIcon.classList.add('active');
        cartIcon.classList.remove('active');
        cartIcon.classList.add('inactive');
        
        setTimeout(adjustScheduleTextSize, 100);
    }
}

// ==================== Drag and Drop ====================

/**
 * @brief Handles drag start event for shop items
 * @param {DragEvent} e - Drag event
 * @details Stores dragged element reference, sets drag styling and data transfer
 * @private
 */
function handleDragStart(e) {
    state.draggedElement = this;
    state.draggedIndex = parseInt(this.dataset.index);
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

/**
 * @brief Handles drag end event cleanup
 * @param {DragEvent} e - Drag event
 * @details Removes drag styling from all shop items
 * @private
 */
function handleDragEnd(e) {
    this.classList.remove('dragging');
    
    document.querySelectorAll('.shop-item').forEach(item => {
        item.classList.remove('drag-over');
    });
}

/**
 * @brief Handles drag over event to enable dropping
 * @param {DragEvent} e - Drag event
 * @returns {boolean} false to prevent default behavior
 * @private
 */
function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
}

/**
 * @brief Handles drag enter event for visual feedback
 * @param {DragEvent} e - Drag event
 * @details Adds drag-over styling to drop target
 * @private
 */
function handleDragEnter(e) {
    if (this !== state.draggedElement) {
        this.classList.add('drag-over');
    }
}

/**
 * @brief Handles drag leave event cleanup
 * @param {DragEvent} e - Drag event
 * @details Removes drag-over styling
 * @private
 */
function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

/**
 * @brief Handles drop event to reorder shop items
 * @param {DragEvent} e - Drag event
 * @returns {boolean} false to prevent default behavior
 * @details Swaps positions of dragged and drop target items in array and out-of-stock set,
 * then refreshes display
 * @private
 */
function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }
    
    if (state.draggedElement !== this) {
        const dropIndex = parseInt(this.dataset.index);
        
        // Swap items
        const temp = state.shopItems[state.draggedIndex];
        state.shopItems[state.draggedIndex] = state.shopItems[dropIndex];
        state.shopItems[dropIndex] = temp;
        
        // Swap out-of-stock status
        const draggedWasOutOfStock = state.outOfStockItems.has(state.draggedIndex);
        const dropWasOutOfStock = state.outOfStockItems.has(dropIndex);
        
        state.outOfStockItems.delete(state.draggedIndex);
        state.outOfStockItems.delete(dropIndex);
        
        if (draggedWasOutOfStock) state.outOfStockItems.add(dropIndex);
        if (dropWasOutOfStock) state.outOfStockItems.add(state.draggedIndex);
        
        displayShopItems();
    }
    
    return false;
}

/**
 * @brief Toggles stock status of a shop item
 * @param {number} index - Index of shop item to toggle
 * @details Adds or removes item from out-of-stock set and refreshes display
 * @private
 */
function toggleItemStock(index) {
    if (state.outOfStockItems.has(index)) {
        state.outOfStockItems.delete(index);
    } else {
        state.outOfStockItems.add(index);
    }
    displayShopItems();
}

// ==================== Settings UI ====================

/**
 * @brief Initializes settings panel and event listeners
 * @param {Object} dataLoaders - Object containing data loading functions
 * @param {Function} dataLoaders.loadRules - Function to reload rules data
 * @param {Function} dataLoaders.loadSchedule - Function to reload schedule data
 * @param {Function} dataLoaders.loadShop - Function to reload shop data
 * @details Sets up all settings controls, loads saved settings, and connects
 * event handlers for theme, title, fonts, visibility toggles, and sheet IDs
 */
export function initializeSettings(dataLoaders) {
    loadSettings();
    
    document.getElementById('settingsIcon').addEventListener('click', openSettings);
    document.getElementById('settingsClose').addEventListener('click', closeSettings);
    
    document.getElementById('settingsOverlay').addEventListener('click', function(e) {
        if (e.target === this) {
            closeSettings();
        }
    });
    
    document.getElementById('themeSelect').addEventListener('change', function(e) {
        applyTheme(e.target.value);
    });
    
    document.getElementById('titleInput').addEventListener('input', function(e) {
        const title = e.target.value || 'THE CLUB';
        document.getElementById('pageTitle').textContent = title;
        localStorage.setItem(SETTINGS_KEYS.TITLE, title);
    });
    
    document.getElementById('fontSelect').addEventListener('change', function(e) {
        applyTitleFont(e.target.value);
    });

    document.getElementById('shopSignToggle').addEventListener('change', function(e) {
        const show = e.target.checked;
        document.getElementById('shopSignContainer').style.display = show ? 'block' : 'none';
        localStorage.setItem(SETTINGS_KEYS.SHOW_SHOP_SIGN, show);
    });
    
    document.getElementById('shopMenuToggle').addEventListener('change', function(e) {
        const show = e.target.checked;
        const toggleSwitch = document.getElementById('toggleSwitch');
        
        if (show) {
            toggleSwitch.style.display = 'flex';
            localStorage.setItem(SETTINGS_KEYS.SHOW_SHOP_MENU, true);
        } else {
            if (state.showingShop) {
                toggleView();
            }
            toggleSwitch.style.display = 'none';
            localStorage.setItem(SETTINGS_KEYS.SHOW_SHOP_MENU, false);
        }
    });
    
    document.getElementById('decorationsToggle').addEventListener('change', function(e) {
        const show = e.target.checked;
        const decorations = document.querySelectorAll('.decoration-sconce');
        decorations.forEach(decoration => {
            decoration.style.display = show ? 'block' : 'none';
        });
        localStorage.setItem(SETTINGS_KEYS.SHOW_DECORATIONS, show);
    });

    document.getElementById('rulesSheetId').addEventListener('input', function(e) {
        const id = e.target.value.trim();
        if (id) {
            CONFIG.RULES_SHEET_ID = id;
            localStorage.setItem(SETTINGS_KEYS.RULES_SHEET_ID, id);
            if (dataLoaders.loadRules) dataLoaders.loadRules();
        }
    });
    
    document.getElementById('scheduleSheetId').addEventListener('input', function(e) {
        const id = e.target.value.trim();
        if (id) {
            CONFIG.SCHEDULE_SHEET_ID = id;
            localStorage.setItem(SETTINGS_KEYS.SCHEDULE_SHEET_ID, id);
            if (dataLoaders.loadSchedule) dataLoaders.loadSchedule();
        }
    });
    
    document.getElementById('shopSheetId').addEventListener('input', function(e) {
        const id = e.target.value.trim();
        if (id) {
            CONFIG.SHOP_SHEET_ID = id;
            localStorage.setItem(SETTINGS_KEYS.SHOP_SHEET_ID, id);
            if (dataLoaders.loadShop) dataLoaders.loadShop();
        }
    });
}

/**
 * @brief Loads all saved settings from localStorage
 * @details Restores theme, title, fonts, visibility toggles, and sheet IDs
 * from localStorage and applies them to UI elements
 * @private
 */
function loadSettings() {
    const savedTheme = localStorage.getItem(SETTINGS_KEYS.THEME);
    if (savedTheme) {
        document.getElementById('themeSelect').value = savedTheme;
    }
    
    const savedTitle = localStorage.getItem(SETTINGS_KEYS.TITLE);
    if (savedTitle) {
        document.getElementById('pageTitle').textContent = savedTitle;
        document.getElementById('titleInput').value = savedTitle;
    }
    
    populateFontSelector();
    
    const showShopSign = localStorage.getItem(SETTINGS_KEYS.SHOW_SHOP_SIGN);
    if (showShopSign !== null) {
        const show = showShopSign === 'true';
        document.getElementById('shopSignToggle').checked = show;
        document.getElementById('shopSignContainer').style.display = show ? 'block' : 'none';
    }
    
    const showShopMenu = localStorage.getItem(SETTINGS_KEYS.SHOW_SHOP_MENU);
    if (showShopMenu !== null) {
        const show = showShopMenu === 'true';
        document.getElementById('shopMenuToggle').checked = show;
        if (!show) {
            document.getElementById('toggleSwitch').style.display = 'none';
        }
    }
    
    const showDecorations = localStorage.getItem(SETTINGS_KEYS.SHOW_DECORATIONS);
    if (showDecorations !== null) {
        const show = showDecorations === 'true';
        document.getElementById('decorationsToggle').checked = show;
        const decorations = document.querySelectorAll('.decoration-sconce');
        decorations.forEach(decoration => {
            decoration.style.display = show ? 'block' : 'none';
        });
    }

    document.getElementById('rulesSheetId').value = CONFIG.RULES_SHEET_ID;
    document.getElementById('scheduleSheetId').value = CONFIG.SCHEDULE_SHEET_ID;
    document.getElementById('shopSheetId').value = CONFIG.SHOP_SHEET_ID;
}

/**
 * @brief Opens the settings overlay panel
 * @details Adds 'show' class to make settings panel visible
 */
export function openSettings() {
    document.getElementById('settingsOverlay').classList.add('show');
}

/**
 * @brief Closes the settings overlay panel
 * @details Removes 'show' class to hide settings panel
 */
export function closeSettings() {
    document.getElementById('settingsOverlay').classList.remove('show');
}

/**
 * @brief Checks if settings panel is currently open
 * @returns {boolean} true if settings panel is visible, false otherwise
 */
export function isSettingsOpen() {
    return document.getElementById('settingsOverlay').classList.contains('show');
}

// ==================== Resize Observers & Text Sizing ====================

/**
 * @brief Sets up ResizeObserver instances for responsive text sizing
 * @details Creates observers for rules and schedule containers that trigger
 * text size adjustments when container dimensions change
 */
export function setupResizeObservers() {
    const rulesContent = document.querySelector('.rules-content');
    const scheduleContainer = document.getElementById('scheduleContainer');
    
    if (window.ResizeObserver) {
        const rulesObserver = new ResizeObserver(() => adjustRulesTextSize());
        rulesObserver.observe(rulesContent);
        
        const scheduleObserver = new ResizeObserver(() => adjustScheduleTextSize());
        scheduleObserver.observe(scheduleContainer);
    }
}

/**
 * @brief Dynamically adjusts rules text size to fit container
 * @details Checks for saved size preference first, otherwise calculates optimal font size
 * by iteratively reducing size until content fits. Also adjusts counter circle sizing.
 * Minimum font size is 0.7rem to maintain readability.
 */
export function adjustRulesTextSize() {
    const savedSize = localStorage.getItem('rules_text_size');
    if (savedSize) {
        applyRulesTextSize(parseFloat(savedSize));
        return;
    }
    
    const rulesList = document.getElementById('rulesList');
    const rulesContent = document.querySelector('.rules-content');
    
    if (!rulesList || rulesList.children.length === 0) return;
    
    const availableHeight = rulesContent.clientHeight;
    
    let fontSize = 1.4;
    rulesList.style.fontSize = fontSize + 'rem';
    
    while (rulesList.scrollHeight > availableHeight && fontSize > 0.7) {
        fontSize -= 0.05;
        rulesList.style.fontSize = fontSize + 'rem';
    }
    
    const counterSize = Math.max(0.7, fontSize * 0.65);
    
    const style = document.createElement('style');
    style.id = 'rules-dynamic-style';
    const existingStyle = document.getElementById('rules-dynamic-style');
    if (existingStyle) existingStyle.remove();
    
    style.textContent = `
        .rules-list li::before {
            width: ${counterSize * 30}px;
            height: ${counterSize * 30}px;
            font-size: ${counterSize}rem;
        }
        .rules-list li {
            padding-left: ${counterSize * 35}px;
        }
    `;
    document.head.appendChild(style);
}

/**
 * @brief Dynamically adjusts schedule text size based on available space
 * @details Calculates optimal font sizes for time slots and activities based on
 * available height per item. Time slot size ranges from 1.2rem to 2.5rem,
 * activity size is 80% of time slot size.
 */
export function adjustScheduleTextSize() {
    const scheduleContainer = document.getElementById('scheduleContainer');
    
    if (!scheduleContainer || scheduleContainer.classList.contains('hidden')) return;
    
    const items = scheduleContainer.querySelectorAll('.schedule-item');
    if (items.length === 0) return;
    
    const availableHeight = scheduleContainer.clientHeight;
    const itemCount = items.length;
    
    const heightPerItem = availableHeight / itemCount;
    let timeSlotSize = Math.min(2.5, heightPerItem / 40);
    timeSlotSize = Math.max(1.2, timeSlotSize);
    let activitySize = timeSlotSize * 0.8;
    
    items.forEach(item => {
        const timeSlot = item.querySelector('.time-slot');
        const activity = item.querySelector('.activity');
        
        if (timeSlot) timeSlot.style.fontSize = timeSlotSize + 'rem';
        if (activity) activity.style.fontSize = activitySize + 'rem';
    });
}

// ==================== Event Listener Setup ====================

/**
 * @brief Initializes primary event listeners for shop status and view toggle
 * @details Sets up click handlers for shop open/closed sign and schedule/shop toggle switch
 */
export function initializeEventListeners() {
    document.getElementById('shopStatus').addEventListener('click', toggleShopStatus);
    document.getElementById('toggleSwitch').addEventListener('click', toggleView);
}
