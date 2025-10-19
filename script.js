const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const amountInput = document.getElementById("amount");
const resultDisplay = document.getElementById("result");
const convertBtn = document.getElementById("convertBtn");

// API for exchange rates (Free and simple)
const apiURL = "https://api.exchangerate-api.com/v4/latest/USD";

async function loadCurrencies() {
  const response = await fetch(apiURL);
  const data = await response.json();
  const currencies = Object.keys(data.rates);

  // Populate dropdowns
  currencies.forEach(code => {
    const option1 = document.createElement("option");
    const option2 = document.createElement("option");
    option1.value = option2.value = code;
    option1.text = option2.text = code;
    fromCurrency.appendChild(option1);
    toCurrency.appendChild(option2);
  });

  fromCurrency.value = "USD";
  toCurrency.value = "INR";
}

convertBtn.addEventListener("click", async () => {
  const amount = parseFloat(amountInput.value);
  if (isNaN(amount) || amount <= 0) {
    resultDisplay.textContent = "Please enter a valid amount.";
    return;
  }

  const from = fromCurrency.value;
  const to = toCurrency.value;

  const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`);
  const data = await response.json();

  const rate = data.rates[to];
  const result = (amount * rate).toFixed(2);

  resultDisplay.textContent = `${amount} ${from} = ${result} ${to}`;
});

loadCurrencies();
