const assets = [
  { symbol: "BTC", name: "Bitcoin", price: 68420, spread: 0.42, volatility: 0.018 },
  { symbol: "ETH", name: "Ethereum", price: 3640, spread: 0.58, volatility: 0.022 },
  { symbol: "SOL", name: "Solana", price: 154, spread: 0.71, volatility: 0.028 },
  { symbol: "BNB", name: "BNB", price: 612, spread: 0.36, volatility: 0.017 },
  { symbol: "XAU", name: "Gold", price: 2386, spread: 0.24, volatility: 0.009 },
  { symbol: "OIL", name: "Crude Oil", price: 78.4, spread: 0.31, volatility: 0.012 },
];

let equity = 50000;
let trades = JSON.parse(localStorage.getItem("bnsDemoTrades") || "[]");
let users = JSON.parse(localStorage.getItem("bnsDemoUsers") || "[]");
const legacyUser = JSON.parse(localStorage.getItem("bnsDemoUser") || "null");
if (legacyUser && !users.some((item) => item.email === legacyUser.email)) {
  users.push({ ...legacyUser, password: legacyUser.password || "" });
  localStorage.setItem("bnsDemoUsers", JSON.stringify(users));
}
let session = JSON.parse(localStorage.getItem("bnsDemoSession") || "null");

const money = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  maximumFractionDigits: 2,
});

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function scoreAsset(asset) {
  const momentum = randomBetween(44, 96);
  const liquidity = randomBetween(50, 94);
  const risk = randomBetween(12, 74);
  const arbitrage = Math.min(98, Math.round(momentum * 0.45 + liquidity * 0.35 + asset.spread * 18 - risk * 0.08));
  return {
    arbitrage,
    action: arbitrage > 78 ? "Simulated Entry" : arbitrage > 62 ? "Watch" : "High Risk",
  };
}

function movePrices() {
  assets.forEach((asset) => {
    const move = randomBetween(-asset.volatility, asset.volatility);
    asset.price = Math.max(0.01, asset.price * (1 + move));
    asset.signal = scoreAsset(asset);
  });
}

function renderMarkets() {
  const marketCards = document.getElementById("marketCards");
  const assetSelect = document.getElementById("assetSelect");
  marketCards.innerHTML = "";
  assetSelect.innerHTML = "";

  assets.forEach((asset) => {
    const badgeClass =
      asset.signal.action === "Simulated Entry" ? "badge" : asset.signal.action === "Watch" ? "badge watch" : "badge risk";

    const card = document.createElement("article");
    card.className = "market-card";
    card.innerHTML = `
      <h3><span>${asset.name}</span><span class="asset-icon">${asset.symbol}</span></h3>
      <div class="price-line">
        <strong>${asset.price > 1000 ? usd.format(asset.price) : "$" + asset.price.toFixed(2)}</strong>
        <span class="${badgeClass}">${asset.signal.action}</span>
      </div>
      <div class="signal">
        <small>AI arbitrage score</small>
        <small>${asset.signal.arbitrage}%</small>
      </div>
      <div class="bar"><span style="width: ${asset.signal.arbitrage}%"></span></div>
      <small>Spread opportunity: ${asset.spread.toFixed(2)}% | Paper signal only</small>
    `;
    marketCards.appendChild(card);

    const option = document.createElement("option");
    option.value = asset.symbol;
    option.textContent = `${asset.name} (${asset.symbol})`;
    assetSelect.appendChild(option);
  });

  const avgConfidence = Math.round(assets.reduce((sum, asset) => sum + asset.signal.arbitrage, 0) / assets.length);
  document.getElementById("confidenceValue").textContent = `${avgConfidence}%`;
}

function renderTrades() {
  const tradeLog = document.getElementById("tradeLog");
  const tradeCount = document.getElementById("tradeCount");
  const pnl = trades.reduce((sum, trade) => sum + trade.pnl, 0);
  document.getElementById("equityValue").textContent = money.format(equity + pnl);
  tradeCount.textContent = String(trades.length);

  if (!trades.length) {
    tradeLog.innerHTML = '<div class="trade-row"><span>No paper trades opened yet.</span></div>';
    return;
  }

  tradeLog.innerHTML = trades
    .slice()
    .reverse()
    .map(
      (trade) => `
        <div class="trade-row">
          <span>${trade.direction} ${trade.asset} | ${money.format(trade.amount)} | ${trade.leverage}x demo</span>
          <strong>${trade.pnl >= 0 ? "+" : ""}${money.format(trade.pnl)}</strong>
          <small>${trade.time} | Paper trade only</small>
        </div>
      `,
    )
    .join("");
}

function renderAccount() {
  const accountStatus = document.getElementById("accountStatus");
  const loginStatus = document.getElementById("loginStatus");
  const tradeSubmit = document.getElementById("tradeSubmit");
  const activeUser = session ? users.find((item) => item.email === session.email) : null;

  accountStatus.textContent = users.length
    ? `${users.length} demo account${users.length === 1 ? "" : "s"} registered on this browser.`
    : "No demo client registered on this browser yet.";

  if (activeUser) {
    loginStatus.textContent = `Logged in as ${activeUser.name} (${activeUser.email}). Paper trading is open.`;
    loginStatus.classList.remove("warning");
    tradeSubmit.disabled = false;
    tradeSubmit.textContent = "Open Paper Trade";
    return;
  }

  loginStatus.textContent = "Login required before opening paper trades.";
  loginStatus.classList.add("warning");
  tradeSubmit.disabled = true;
  tradeSubmit.textContent = "Login to Open Paper Trade";
}

function drawMarketCanvas() {
  const canvas = document.getElementById("marketCanvas");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#0b1721");
  gradient.addColorStop(1, "#102536");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  for (let x = 0; x < width; x += 70) {
    ctx.strokeStyle = "rgba(255,255,255,0.045)";
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y < height; y += 52) {
    ctx.strokeStyle = "rgba(255,255,255,0.045)";
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const points = [];
  for (let i = 0; i < 40; i += 1) {
    const x = (i / 39) * width;
    const y = height * 0.58 + Math.sin(i * 0.55 + Date.now() / 900) * 42 - i * 2.2 + randomBetween(-14, 14);
    points.push([x, y]);
  }

  ctx.lineWidth = 4;
  ctx.strokeStyle = "#28d489";
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  const fill = ctx.createLinearGradient(0, 100, 0, height);
  fill.addColorStop(0, "rgba(40, 212, 137, 0.28)");
  fill.addColorStop(1, "rgba(40, 212, 137, 0)");
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.fillStyle = "rgba(73, 200, 255, 0.9)";
  points.slice(-5).forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  });
}

document.getElementById("refreshSignals").addEventListener("click", () => {
  movePrices();
  renderMarkets();
});

document.getElementById("tradeForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const activeUser = session ? users.find((item) => item.email === session.email) : null;
  if (!activeUser) {
    document.getElementById("loginStatus").textContent = "Please login to your demo account before opening a paper trade.";
    document.getElementById("loginStatus").classList.add("warning");
    location.hash = "login";
    renderAccount();
    return;
  }

  const asset = document.getElementById("assetSelect").value;
  const direction = document.getElementById("directionSelect").value;
  const amount = Number(document.getElementById("amountInput").value || 0);
  const leverage = Number(document.getElementById("leverageSelect").value || 1);
  const selected = assets.find((item) => item.symbol === asset);
  const signalBias = selected.signal.action === "Simulated Entry" ? 1 : selected.signal.action === "Watch" ? 0.45 : -0.2;
  const pnl = amount * leverage * randomBetween(-0.018, 0.025) + amount * signalBias * randomBetween(0.002, 0.01);

  trades.push({
    asset,
    direction,
    amount,
    leverage,
    pnl,
    time: new Date().toLocaleString(),
    user: activeUser.email,
  });
  localStorage.setItem("bnsDemoTrades", JSON.stringify(trades));
  renderTrades();
});

document.getElementById("clearTrades").addEventListener("click", () => {
  trades = [];
  localStorage.setItem("bnsDemoTrades", JSON.stringify(trades));
  renderTrades();
});

document.getElementById("registerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("emailInput").value.trim().toLowerCase();
  const existing = users.find((item) => item.email === email);
  if (existing) {
    document.getElementById("accountStatus").textContent = "This email is already registered. Please login instead.";
    location.hash = "login";
    return;
  }

  const user = {
    name: document.getElementById("nameInput").value.trim(),
    email,
    password: document.getElementById("passwordInput").value,
    created: new Date().toISOString(),
  };
  users.push(user);
  localStorage.setItem("bnsDemoUsers", JSON.stringify(users));
  session = { email: user.email, loggedInAt: new Date().toISOString() };
  localStorage.setItem("bnsDemoSession", JSON.stringify(session));
  event.target.reset();
  renderAccount();
  location.hash = "paper-trading";
});

document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("loginEmailInput").value.trim().toLowerCase();
  const password = document.getElementById("loginPasswordInput").value;
  const user = users.find((item) => item.email === email && item.password === password);

  if (!user) {
    const loginStatus = document.getElementById("loginStatus");
    loginStatus.textContent = "Login failed. Check the demo email and password, or create a new demo account.";
    loginStatus.classList.add("warning");
    return;
  }

  session = { email: user.email, loggedInAt: new Date().toISOString() };
  localStorage.setItem("bnsDemoSession", JSON.stringify(session));
  event.target.reset();
  renderAccount();
  location.hash = "paper-trading";
});

document.getElementById("logoutButton").addEventListener("click", () => {
  session = null;
  localStorage.removeItem("bnsDemoSession");
  renderAccount();
});

movePrices();
renderMarkets();
renderTrades();
renderAccount();
drawMarketCanvas();

setInterval(() => {
  movePrices();
  renderMarkets();
  trades = trades.map((trade) => ({
    ...trade,
    pnl: trade.pnl + trade.amount * trade.leverage * randomBetween(-0.002, 0.0028),
  }));
  localStorage.setItem("bnsDemoTrades", JSON.stringify(trades));
  renderTrades();
}, 5000);

setInterval(drawMarketCanvas, 1500);
