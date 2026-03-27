// wRTC Bridge Dashboard - Main App
// Import data layer (for module environments)
let dataLayer;
if (typeof require !== 'undefined') {
    dataLayer = require('./data-layer.js');
}

// Config
const CONFIG = {
    REFRESH_INTERVAL: 30000 // 30 seconds
};

// State
let state = {
    rtcLocked: 0,
    wrtcSupply: 0,
    feeRevenue: 0,
    price: 0,
    priceChange24h: 0,
    wrapTxs: [],
    unwrapTxs: [],
    lastSync: null,
    health: { rustchain: false, solana: false }
};

// Format helpers
const formatNumber = (num) => {
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
};

const formatPrice = (price) => '$' + price.toFixed(3);

const shortenAddress = (addr) => addr.slice(0, 6) + '...' + addr.slice(-4);

// API functions using data layer
async function fetchRTCLocked() {
    if (dataLayer?.getRTCLocked) {
        return dataLayer.getRTCLocked();
    }
    // Fallback to global function if loaded via script tag
    if (typeof getRTCLocked === 'function') {
        return getRTCLocked();
    }
    return 0;
}

async function fetchWRTCSupply() {
    if (dataLayer?.getWRTCSupply) {
        return dataLayer.getWRTCSupply();
    }
    if (typeof getWRTCSupply === 'function') {
        return getWRTCSupply();
    }
    return 0;
}

async function fetchPrice() {
    if (dataLayer?.getPrice) {
        return dataLayer.getPrice();
    }
    if (typeof getPrice === 'function') {
        return getPrice();
    }
    return { price: 0, change24h: 0 };
}

async function fetchTransactions() {
    if (dataLayer?.getTransactions) {
        return dataLayer.getTransactions();
    }
    if (typeof getTransactions === 'function') {
        return getTransactions();
    }
    return { wraps: [], unwraps: [] };
}

async function fetchBridgeHealth() {
    if (dataLayer?.getBridgeHealth) {
        return dataLayer.getBridgeHealth();
    }
    if (typeof getBridgeHealth === 'function') {
        return getBridgeHealth();
    }
    return { rustchain: false, solana: false, lastSync: new Date() };
}

// Render functions
function renderStats() {
    document.getElementById('rtc-locked').textContent = formatNumber(state.rtcLocked);
    document.getElementById('wrtc-supply').textContent = formatNumber(state.wrtcSupply);
    document.getElementById('fee-revenue').textContent = formatNumber(state.feeRevenue) + ' RTC';
    document.getElementById('price').textContent = formatPrice(state.price);
    
    const priceChangeEl = document.getElementById('price-change');
    priceChangeEl.textContent = (state.priceChange24h >= 0 ? '+' : '') + state.priceChange24h.toFixed(1) + '% (24h)';
    priceChangeEl.className = 'change ' + (state.priceChange24h >= 0 ? 'positive' : 'negative');
}

function renderTxList(txs, elementId, type) {
    const list = document.getElementById(elementId);
    if (!txs || txs.length === 0) {
        list.innerHTML = '<li class="tx-item">No recent transactions</li>';
        return;
    }
    
    list.innerHTML = txs.map(tx => `
        <li class="tx-item">
            <div>
                <span class="tx-type tx-${type}">${type.toUpperCase()}</span>
                <div style="margin-top: 0.5rem; font-family: monospace; font-size: 0.875rem;">
                    ${formatNumber(tx.amount)} ${type === 'wrap' ? 'RTC → wRTC' : 'wRTC → RTC'}
                </div>
                <div style="color: #666; font-size: 0.75rem; margin-top: 0.25rem;">
                    ${shortenAddress(tx.from)} → ${shortenAddress(tx.to)}
                </div>
            </div>
            <div style="text-align: right;">
                <div style="color: #888; font-size: 0.875rem;">${tx.time}</div>
                <div style="font-family: monospace; font-size: 0.75rem; color: #666; margin-top: 0.25rem;">
                    ${tx.tx}
                </div>
            </div>
        </li>
    `).join('');
}

function renderLastSync() {
    const el = document.getElementById('last-sync');
    if (state.lastSync) {
        el.textContent = state.lastSync.toLocaleTimeString();
    }
}

// Main update function
async function updateDashboard() {
    try {
        // Parallel fetch
        const [rtcLocked, wrtcSupply, priceData, txs, health] = await Promise.all([
            fetchRTCLocked(),
            fetchWRTCSupply(),
            fetchPrice(),
            fetchTransactions(),
            fetchBridgeHealth()
        ]);
        
        state.rtcLocked = rtcLocked;
        state.wrtcSupply = wrtcSupply;
        state.price = priceData.price;
        state.priceChange24h = priceData.change24h;
        state.wrapTxs = txs.wraps || [];
        state.unwrapTxs = txs.unwraps || [];
        state.health = health;
        state.lastSync = health.lastSync;
        
        // Calculate fee revenue estimate
        state.feeRevenue = (state.rtcLocked - state.wrtcSupply) * 0.01; // 1% fee estimate
        
        // Render
        renderStats();
        renderTxList(state.wrapTxs, 'wrap-txs', 'wrap');
        renderTxList(state.unwrapTxs, 'unwrap-txs', 'unwrap');
        renderHealth();
        renderLastSync();
        
    } catch (error) {
        console.error('Dashboard update failed:', error);
        // Show error state
        document.getElementById('rtc-locked').textContent = 'Error';
        document.getElementById('wrtc-supply').textContent = 'Error';
    }
}

function renderHealth() {
    const rustchainEl = document.querySelector('.status.online');
    const solanaEl = document.querySelectorAll('.status.online')[1];
    
    if (rustchainEl) {
        rustchainEl.textContent = state.health.rustchain ? 'Online' : 'Offline';
        rustchainEl.className = 'status ' + (state.health.rustchain ? 'online' : 'offline');
    }
    if (solanaEl) {
        solanaEl.textContent = state.health.solana ? 'Online' : 'Offline';
        solanaEl.className = 'status ' + (state.health.solana ? 'online' : 'offline');
    }
}

// Refresh countdown
let countdown = 30;
setInterval(() => {
    countdown--;
    if (countdown <= 0) countdown = 30;
    const el = document.getElementById('next-refresh');
    if (el) el.textContent = countdown;
}, 1000);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
    setInterval(updateDashboard, CONFIG.REFRESH_INTERVAL);
});

// Export for testing
if (typeof module !== 'undefined') {
    module.exports = { fetchRTCLocked, fetchWRTCSupply, fetchPrice, formatNumber };
}
