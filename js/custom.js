const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const resultDiv = document.getElementById("result");

let currencyInfo = {};

// 🔹 Load country, currency name & flag
async function loadCountryInfo() {
    try {
        const res = await fetch("https://restcountries.com/v3.1/all");
        const countries = await res.json();

        countries.forEach(country => {
            if (!country.currencies || !country.flag) return;

            Object.entries(country.currencies).forEach(([code, info]) => {
                if (!currencyInfo[code]) {
                    currencyInfo[code] = {
                        name: info.name,
                        country: country.name.common,
                        flag: country.flag
                    };
                }
            });
        });
    } catch (error) {
        console.error("Country API error:", error);
    }
}

// 🔹 Load all currencies (with name + flag)
async function loadCurrencies() {
    try {
        await loadCountryInfo();

        const response = await fetch("https://open.er-api.com/v6/latest/USD");
        const data = await response.json();
        const currencies = Object.keys(data.rates);

        currencies.forEach(currency => {
            const info = currencyInfo[currency];

            const label = info
                ? `${info.flag} ${currency} - ${info.name}`
                : currency;

            fromCurrency.add(new Option(label, currency));
            toCurrency.add(new Option(label, currency));
        });

        // Default selection
        fromCurrency.value = "USD";
        toCurrency.value = "BDT";

    } catch (error) {
        console.error("Currency API error:", error);
    }
}

// Load on page start
loadCurrencies();

// 🔹 Convert currency
async function convertCurrency() {
    const amount = document.getElementById("amount").value;
    const from = fromCurrency.value;
    const to = toCurrency.value;

    if (!amount || amount <= 0) {
        alert("Please enter a valid amount");
        return;
    }
        resultDiv.innerText = "Converting...";

    try {
        const response = await fetch(`https://open.er-api.com/v6/latest/${from}`);
        const data = await response.json();

        const rate = data.rates[to];
        const converted = (amount * rate).toFixed(2);

        resultDiv.innerText = `${amount} ${from} = ${converted} ${to}`;
    } catch (error) {
        resultDiv.innerText = "Conversion failed!";
        console.error(error);
    }
}

function swapCurrency() {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;

    if (document.getElementById("amount").value) {
        convertCurrency();
    }
}

