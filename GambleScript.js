const sentences = [
    { text: "!", weight: 1 },
];

function getRandomSentence() {
    const totalWeight = sentences.reduce((sum, s) => sum + s.weight, 0);
    let rand = Math.random() * totalWeight;
    for (const s of sentences) {
        if (rand < s.weight) return s.text;
        rand -= s.weight;
    }
    // Fallback (should not happen)
    return sentences[0].text;
}

// Weighted list: index is the sprite (0-8), weight is the chance
// Controls odds of gambling >:D
const textures = [
    { row: 0, col: 0, weight: 1, text: "Apple" },
    { row: 0, col: 1, weight: 2, text: "Banana" },
    { row: 0, col: 2, weight: 2, text: "Cross" },
    { row: 1, col: 0, weight: 1, text: "Heart" },
    { row: 1, col: 1, weight: 0, text: "Empty" },
    { row: 1, col: 2, weight: 0, text: "Empty" },
    { row: 2, col: 0, weight: 0, text: "Empty" },
    { row: 2, col: 1, weight: 0, text: "Empty" },
    { row: 2, col: 2, weight: 0, text: "Empty" }
];



function getRandomTexture() {
    const totalWeight = textures.reduce((sum, t) => sum + t.weight, 0);
    let rand = Math.random() * totalWeight;
    for (const t of textures) {
        if (rand < t.weight) return t;
        rand -= t.weight;
    }
    return textures[0]; // fallback
}


function startGamble() {

    // Validate bet before proceeding
    bet = parseInt(document.getElementById("BetInput").value, 10) || 1;
    if (bet > money || bet <= 0) {
        alert("Invalid bet amount!");
        return;
    }

    money -= bet; // Deduct the bet amount

    let results = [];
    for (let i = 0; i < 3; i++) {
        const t = getRandomTexture();
        const x = -t.col * 256;
        const y = -t.row * 256;
        const textureDiv = document.getElementById(`texture${i + 1}`);
        textureDiv.style.backgroundPosition = `${x}px ${y}px`;
        textureDiv.style.display = "inline-block";
        results.push(t.text);
    }

    // Determine outcome based on the three results
    let outcome = "";
    let payout = 0;
    if (results.filter(r => r === "Heart").length >= 1) {
        const heartCount = results.filter(r => r === "Heart").length;
        outcome = `You got ${heartCount} hearts! You win ${heartCount} more spins!`;
        payout = bet * heartCount;
    } else if (results[0] === results[1] && results[1] === results[2]) {

        if (results[0] === "Apple") {
            outcome = `JACKPOT! Three ${results[0]}s!`;
            payout = bet * 20;
        } else if (results[0] === "Banana") {
            outcome = `Nice! Three ${results[0]}s!`;
            payout = bet * 5;
        } else {
            outcome = `AH DANG IT! Three ${results[0]}s!`;
            payout = bet * -2; // Lose double the bet
        }
    } else if (results.includes("Apple")) {
        outcome = "Wait till your wife hears about this!";
        payout = 0;
    } else if (results.includes("Banana")) {
        outcome = "College tution gone!";
        payout = 0;
    } else {
        outcome = "AH DANG IT!";
        payout = 0;
    }

    // Add winnings
    money += payout;

    // Update display
    document.getElementById("MoneyValue").textContent = money;

    // Show result
    let resultDiv = document.getElementById("gambleResult");
    if (!resultDiv) {
        resultDiv = document.createElement("div");
        resultDiv.id = "gambleResult";
        document.body.appendChild(resultDiv);
    }
    resultDiv.innerHTML = `
        <p>Results: ${results.join(", ")}</p>
        <strong>${outcome}</strong><br>
        <span>${
            payout > 0
                ? `You won $${payout}!`
                : payout < 0
                    ? `You lost $${-payout}.`
                    : `You lost $${bet}.`
        }
    </span>
`;
}