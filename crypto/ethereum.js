const axios = require('axios');
let lastEthereumPrice = null;

const { loadUsers, deleteUser } = require('../users');
const { loadCoinsFile, updateCoinPrice, getCoinPrice } = require('../price.js');

//function that get a current eth price, uses binance api
async function getEthereumPrice() {
    const ethereum = await axios.get("https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT");
    return Number(ethereum.data.price).toFixed(2);
}

//A function that checks for price changes; if the change is greater than 0.5 percent, it sends the price
async function checkEthereumPrice(bot) {
    let users = loadUsers(); //request a list of users for send a price
    const currentEthereumPrice = await getEthereumPrice(); //get current price
    updateCoinPrice('Ethereum', currentEthereumPrice);
    const diff = ((currentEthereumPrice - lastEthereumPrice) / lastEthereumPrice) * 100; //calculates the difference as a percentage

    //When the bot is launched for the first time, it should not send “changed Infinity%” 
    if (lastEthereumPrice === null) {
        lastEthereumPrice = currentEthereumPrice;
        return;
    }
    
    //if the difference is greater than 0.5
    if (Math.abs(diff) > 0.5) {
        for (const [chatId, data] of Object.entries(users)) {
            if (data.coins.includes("ETH")) {
                try {
                    //Sends new price to every user
                    await bot.sendMessage(chatId, `Ethereum changed ${diff.toFixed(2)}%, current price: ${currentEthereumPrice}$`)
                } catch (error) {
                    console.error(`Can't send the message to user ${chatId}`, error.message);

                    // 403: bot was blocked or kicked, 400 "chat not found": chat does not exist
                    const description = error.response?.body?.description || error.message;
                    const errorCode = error.response?.body?.error_code;

                    if (errorCode === 403 || description.includes('chat not found')) {
                        deleteUser(chatId);
                    }
                }
            }
        }
        //updates price
        lastEthereumPrice = currentEthereumPrice;
    }
}

module.exports = {
    getEthereumPrice,
    checkEthereumPrice
}