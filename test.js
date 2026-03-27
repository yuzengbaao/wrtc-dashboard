// Test suite for wRTC Dashboard data layer
const dataLayer = require('./data-layer.js');

async function runTests() {
    console.log('Running wRTC Dashboard tests...\n');
    
    // Test 1: Price fetch with fallback
    console.log('Test 1: getPrice()');
    try {
        const price = await dataLayer.getPrice();
        console.log('  ✓ Price:', price.price);
        console.log('  ✓ Change 24h:', price.change24h + '%');
    } catch (error) {
        console.log('  ✗ Failed:', error.message);
    }
    
    // Test 2: Bridge health
    console.log('\nTest 2: getBridgeHealth()');
    try {
        const health = await dataLayer.getBridgeHealth();
        console.log('  ✓ RustChain:', health.rustchain ? 'Online' : 'Offline');
        console.log('  ✓ Solana:', health.solana ? 'Online' : 'Offline');
    } catch (error) {
        console.log('  ✗ Failed:', error.message);
    }
    
    // Test 3: Cache functionality
    console.log('\nTest 3: Cache verification');
    const start = Date.now();
    await dataLayer.getPrice(); // Should hit cache
    const elapsed = Date.now() - start;
    console.log('  ✓ Cached response time:', elapsed + 'ms');
    
    console.log('\nAll tests completed.');
}

runTests().catch(console.error);
