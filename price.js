const fs = require('fs');
//Coins file path
const PRICES_FILE = 'prices.json';

function loadCoinsFile () {
    //if coins file doesn't exist yet return an empty object
    if (!fs.existsSync(PRICES_FILE)) return {};
    return JSON.parse(fs.readFileSync(PRICES_FILE, 'utf8'));
}

function updateCoinPrice(coin, price) {
    let coins = loadCoinsFile();

    //Update coin's price
    coins[coin] = price;
    //Write updates in the file
    fs.writeFileSync(PRICES_FILE, JSON.stringify(coins, null, 2));
}

//Send current coin price
function getCoinPrice(coin) {
    let coins = loadCoinsFile();
    if (!(coin in coins)) return null;

    return coins[coin];
}

module.exports = {
    loadCoinsFile,
    updateCoinPrice,
    getCoinPrice
}