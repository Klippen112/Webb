let money = 100;
let bet = 10;

function updateDisplay() {
    document.getElementById("MoneyValue").textContent = money;
    document.getElementById("BetInput").value = bet;
}

function validateBet() {
    const betInput = document.getElementById("BetInput");
    const betError = document.getElementById("BetError");
    bet = parseInt(betInput.value, 10) || 1;
    if (bet > money) {
        betError.style.display = "inline";
        document.getElementById("GambleButton").style.pointerEvents = "none";
        document.getElementById("GambleButton").style.opacity = "0.5";
    } else {
        betError.style.display = "none";
        document.getElementById("GambleButton").style.pointerEvents = "auto";
        document.getElementById("GambleButton").style.opacity = "1";
    }
}

window.onload = function() {
    updateDisplay();
    document.getElementById("BetInput").addEventListener("input", validateBet);
    validateBet();
};