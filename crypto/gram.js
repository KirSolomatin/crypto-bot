const axios = require('axios');
let lastGramPrice = null;

const { loadUsers, deleteUser } = require('../users');
const { loadCoinsFile, updateCoinPrice, getCoinPrice } = require('../price.js');

//function that get a current gram price, uses binance api
async function getGramPrice() {
    const gram = await axios.get("https://api.binance.com/api/v3/ticker/price?symbol=GRAMUSDT");
    return Number(gram.data.price).toFixed(2);
}

//A function that checks for price changes; if the change is greater than 0.5 percent, it sends the price
async function checkGramPrice(bot) {
    let users = loadUsers(); //request a list of users for send a price
    const currentGramPrice = await getGramPrice(); //get current price
    updateCoinPrice('Gram', currentGramPrice);
    const diff = ((currentGramPrice - lastGramPrice) / lastGramPrice) * 100; //calculates the difference as a percentage

    //When the bot is launched for the first time, it should not send “changed Infinity%” 
    if (lastGramPrice === null) {
        lastGramPrice = currentGramPrice;
        return;
    }

    //if the difference is greater than 0.5
    if (Math.abs(diff) >= 5) {
        for (const [chatId, data] of Object.entries(users)) {
            if (data.coins.includes("GRAM")) {
                try {
                    //Sends new price to every user
                    await bot.sendMessage(chatId, `Gram changed ${diff.toFixed(2)}%, current price: ${currentGramPrice}$`)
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
        lastGramPrice = currentGramPrice;
    }
}

module.exports = {
    getGramPrice,
    checkGramPrice
}