// Let each flip card toggle with a click, Enter, or Space.
document.querySelectorAll(".flip-card").forEach(card => {
    const flipCard = () => {
        const isFlipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(isFlipped));
    };

    card.addEventListener("click", flipCard);
    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            flipCard();
        }
    });
});

// Read the available game choices from the table's first row.
const gameTitles = Array.from(
    document.querySelectorAll(".table-container tbody tr:first-child td"),
    cell => cell.textContent.trim()
).filter(Boolean);

// Find the voting controls that the page markup provides.
const voteForm = document.getElementById("game-vote-form");
const gameInput = document.getElementById("game-choice");
const gameOptions = document.getElementById("game-options");
const voteChart = document.getElementById("vote-chart");
const voteFeedback = document.getElementById("vote-feedback");

// Fail clearly if the voting form or its game-title source is missing.
if (gameTitles.length === 0 || !voteForm || !gameInput || !gameOptions || !voteChart || !voteFeedback) {
    throw new Error("The game voting form or first-row game titles are missing.");
}

// Start every game at zero and create its suggestion and chart row.
const voteCounts = new Map(gameTitles.map(title => [title, 0]));
const chartEntries = gameTitles.map(title => {
    const option = document.createElement("option");
    option.value = title;
    gameOptions.appendChild(option);

    const row = document.createElement("div");
    row.className = "vote-chart-row";
    row.setAttribute("role", "listitem");

    const label = document.createElement("span");
    label.className = "vote-chart-label";
    label.textContent = title;

    const track = document.createElement("div");
    track.className = "vote-chart-track";
    track.setAttribute("aria-hidden", "true");

    const bar = document.createElement("div");
    bar.className = "vote-chart-bar";
    track.appendChild(bar);

    const countLabel = document.createElement("span");
    countLabel.className = "vote-chart-count";

    row.append(label, track, countLabel);
    voteChart.appendChild(row);

    return { title, bar, countLabel };
});

// Refresh the bars and displayed counts after each vote.
const renderVoteChart = () => {
    const highestVoteCount = Math.max(0, ...voteCounts.values());

    chartEntries.forEach(({ title, bar, countLabel }) => {
        const votes = voteCounts.get(title);
        if (votes === undefined) {
            throw new Error(`Missing vote count for ${title}.`);
        }

        bar.style.width = highestVoteCount === 0 ? "0%" : `${votes / highestVoteCount * 100}%`;
        countLabel.textContent = `${votes} ${votes === 1 ? "person" : "people"}`;
    });
};

// Clear old validation feedback while the user edits the input.
gameInput.addEventListener("input", () => gameInput.setCustomValidity(""));

// Accept only a game title from the table, then record and display the vote.
voteForm.addEventListener("submit", event => {
    event.preventDefault();

    const enteredTitle = gameInput.value.trim();
    const selectedTitle = gameTitles.find(
        title => title.toLocaleLowerCase() === enteredTitle.toLocaleLowerCase()
    );

    if (!selectedTitle) {
        gameInput.setCustomValidity("Choose a game title from the suggestions.");
        gameInput.reportValidity();
        return;
    }

    const currentCount = voteCounts.get(selectedTitle);
    if (currentCount === undefined) {
        throw new Error(`Missing vote count for ${selectedTitle}.`);
    }

    voteCounts.set(selectedTitle, currentCount + 1);
    renderVoteChart();
    voteFeedback.textContent = `Vote recorded for ${selectedTitle}.`;
    gameInput.value = "";
});

// Show the initial chart with all game totals at zero.
renderVoteChart();