// data.js - Google Sheets data fetching and parsing

import { CONFIG } from './config.js';

// ==================== Data Fetching ====================

export async function fetchSheetData(sheetId) {
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
    try {
        const response = await fetch(url);
        const text = await response.text();
        return parseCSV(text);
    } catch (error) {
        console.error('Error fetching sheet data:', error);
        return null;
    }
}

export function parseCSV(text) {
    const lines = text.split('\n');
    return lines.map(line => {
        const values = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                values.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        values.push(current.trim());
        return values;
    }).filter(row => row.some(cell => cell !== ''));
}

// ==================== Rules Data ====================

export async function loadRules() {
    const data = await fetchSheetData(CONFIG.RULES_SHEET_ID);
    if (data && data.length > 0) {
        return data;
    } else {
        console.warn('No rules data loaded, using fallback');
        return [
            ['Be respectful to everyone'],
            ['Keep the space clean'],
            ['No running in the halls'],
            ['Complete homework before activities'],
            ['Follow all safety rules']
        ];
    }
}

// ==================== Schedule Data ====================

export async function loadSchedule() {
    const data = await fetchSheetData(CONFIG.SCHEDULE_SHEET_ID);
    
    if (data && data.length > 0) {
        const dayOfWeek = new Date().getDay();
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return parseScheduleData(data, dayNames[dayOfWeek]);
    } else {
        console.warn('No schedule data loaded, using fallback');
        return [
            {start: '3:00', end: '3:30', activity: 'Check-in & Free Time'},
            {start: '3:30', end: '4:00', activity: 'Homework Help'},
            {start: '4:00', end: '4:30', activity: 'Snack Break'},
            {start: '4:30', end: '5:30', activity: 'Club Activities'},
            {start: '5:30', end: '6:00', activity: 'Clean-up & Dismissal'}
        ];
    }
}

export function parseScheduleData(data, currentDay) {
    if (!data) return [];
    
    const schedule = [];
    
    for (let i = 0; i < data.length; i++) {
        const firstCell = data[i][0] ? data[i][0].toLowerCase().trim() : '';
        
        if (firstCell === currentDay.toLowerCase()) {
            for (let j = i + 1; j < data.length; j++) {
                const row = data[j];
                const firstCol = row[0] ? row[0].trim() : '';
                
                if (firstCol && ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].includes(firstCol.toLowerCase())) {
                    break;
                }
                
                if (row.length >= 3) {
                    const start = row[0] ? row[0].trim() : '';
                    const end = row[1] ? row[1].trim() : '';
                    const activity = row[2] ? row[2].trim() : '';
                    
                    if (start && (start.includes(':') || !isNaN(parseInt(start)))) {
                        schedule.push({
                            start: start,
                            end: end,
                            activity: activity || 'Free Time'
                        });
                    } else if (row.length >= 4 && row[1] && row[1].includes(':')) {
                        schedule.push({
                            start: row[1].trim(),
                            end: row[2].trim(),
                            activity: row[3].trim() || 'Free Time'
                        });
                    }
                }
                
                if (schedule.length >= 8) break;
            }
            break;
        }
    }
    
    return schedule;
}

export function parseTime(timeStr) {
    if (!timeStr) return 0;
    
    const cleaned = timeStr.replace(/[^\d:]/g, '');
    const parts = cleaned.split(':');
    
    if (parts.length < 2) return 0;
    
    let hours = parseInt(parts[0]) || 0;
    const minutes = parseInt(parts[1]) || 0;
    
    if (hours >= 2 && hours < 8) {
        hours += 12;
    }
    
    return hours * 60 + minutes;
}

// ==================== Shop Data ====================

export async function loadShopItems() {
    const data = await fetchSheetData(CONFIG.SHOP_SHEET_ID);
    
    if (data && data.length > 0) {
        const items = parseShopItems(data);
        items.sort((a, b) => b.price - a.price);
        return items;
    } else {
        console.warn('No shop data loaded, using fallback');
        return [
            {name: 'Soda', price: 20},
            {name: 'Chips', price: 15},
            {name: 'Popcorn', price: 12},
            {name: 'Candy Bar', price: 10},
            {name: 'Cookies', price: 8}
        ];
    }
}

export function parseShopItems(data) {
    return data.map(row => ({
        name: row[0] ? row[0].trim() : 'Unknown Item',
        price: parseInt(row[1]) || 0
    })).filter(item => item.name && item.name !== 'Unknown Item' && item.name !== '');
}