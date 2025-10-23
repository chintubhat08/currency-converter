// HTML Elements
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const amountInput = document.getElementById("amount");
const resultDisplay = document.getElementById("result");
const convertBtn = document.getElementById("convertBtn");
const recentList = document.getElementById("recentConversions");

const API_KEY = "a59d1f98e49413b73c3ca36c"; // your exchangerate-api key
const BASE_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}`;
const JSON_SERVER_URL = "http://localhost:3000/conversions"; // your local backend

// Load available currencies
async function loadCurrencies() {
  const res = await fetch(`${BASE_URL}/codes`);
  const data = await res.json();

  if (data.result !== "success") {
    resultDisplay.textContent = "❌ Failed to load currencies.";
    return;
  }

  const currencies = data.supported_codes;
  currencies.forEach(([code, name]) => {
    const option1 = document.createElement("option");
    const option2 = document.createElement("option");
    option1.value = option2.value = code;
    option1.text = option2.text = `${code} (${name})`;
    fromCurrency.appendChild(option1);
    toCurrency.appendChild(option2);
  });

  fromCurrency.value = "USD";
  toCurrency.value = "INR";
}

// Convert and Save
convertBtn.addEventListener("click", async () => {
  const amount = parseFloat(amountInput.value);
  if (isNaN(amount) || amount <= 0) {
    resultDisplay.textContent = "⚠️ Please enter a valid amount.";
    return;
  }

  const from = fromCurrency.value;
  const to = toCurrency.value;

  const res = await fetch(`${BASE_URL}/latest/${from}`);
  const data = await res.json();

  if (data.result !== "success") {
    resultDisplay.textContent = "❌ Conversion failed.";
    return;
  }

  const rate = data.conversion_rates[to];
  const converted = amount * rate;

  const userLocale = navigator.language || 'en-IN';
  const formatted = new Intl.NumberFormat(userLocale, {
    style: "currency",
    currency: to,
  }).format(converted);

  resultDisplay.textContent = `${amount} ${from} = ${formatted} (1 ${from} = ${rate.toFixed(4)} ${to})`;

  // Save to JSON Server
  saveConversion(from, to, amount, converted);
});

// Save conversion to JSON Server
async function saveConversion(from, to, amount, result) {
  try {
    await fetch(JSON_SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        amount,
        result,
        date: new Date().toLocaleString()
      })
    });
    console.log("Conversion saved to local JSON Server");
    showSavedConversions(); // Refresh list
  } catch (error) {
    console.error("Failed to save conversion:", error);
  }
}

// Fetch & show saved conversions beautifully
async function showSavedConversions() {
  try {
    const res = await fetch(JSON_SERVER_URL);
    const data = await res.json();

    const list = document.getElementById("recentConversions");
    list.innerHTML = "";

    if (data.length === 0) {
      list.innerHTML = "<li style='text-align:center; color:#777;'>No recent conversions yet.</li>";
      return;
    }

    data.slice(-5).reverse().forEach(item => {
      const li = document.createElement("li");
      li.innerHTML = `
        <div>
          💱 <strong>${item.amount}</strong> ${item.from} → <strong>${item.result.toFixed(2)}</strong> ${item.to}
          <br>
          <span>${item.date}</span>
        </div>
      `;
      list.appendChild(li);
    });
  } catch (error) {
    console.error("Failed to load saved conversions:", error);
  }
}

// Clear all history (from UI + JSON Server)
document.getElementById("clearHistoryBtn").addEventListener("click", async () => {
  if (!confirm("Are you sure you want to delete all conversions?")) return;

  try {
    const res = await fetch(JSON_SERVER_URL);
    const data = await res.json();

    // Delete each record one by one
    await Promise.all(data.map(item => 
      fetch(`${JSON_SERVER_URL}/${item.id}`, { method: "DELETE" })
    ));

    console.log("All conversions deleted!");
    showSavedConversions();
  } catch (error) {
    console.error("Failed to clear history:", error);
  }
});


// Initialize on page load
loadCurrencies();
showSavedConversions();
