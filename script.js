const fromInput = document.querySelector('.inputFrom');
const toInput = document.querySelector('.inputTo');
const fromButtons = document.querySelectorAll('.money');
const toButtons = document.querySelectorAll('.mon');
const rateTexts = document.querySelectorAll('.box1 p, .box2 p');

let fromCurrency = '';
let toCurrency = '';
let rates = null;
let lastEdited = null; 
let lastFromButton = null;
let lastToButton = null;

const API_KEY = 'cur_live_jGCi3cDlRb2k6NMbll0P25zGAyhXMUwq8Tx29sYn';


const statusDiv = document.createElement('div');
statusDiv.style.position='fixed';
statusDiv.style.bottom='10px';
statusDiv.style.left='50%';
statusDiv.style.transform='translateX(-50%)';
statusDiv.style.background='#333';
statusDiv.style.color='white';
statusDiv.style.padding='5px 15px';
statusDiv.style.borderRadius='5px';
statusDiv.style.display='none';
document.body.appendChild(statusDiv);


function formatNumber(value) {
    value = value.replace(',', '.');
    const parts = value.split('.');
    if(parts[1]) parts[1] = parts[1].slice(0,5);
    return parts.join('.');
}


async function loadRates() {
    if(!navigator.onLine) return;
    if(fromCurrency && toCurrency && lastFromButton === fromCurrency && lastToButton === toCurrency) return;

    try {
        const res = await fetch('https://api.currencyapi.com/v3/latest', { headers:{apikey: API_KEY}});
        const data = await res.json();
        rates = data.data;
        updateRateTexts();
        if(lastEdited==='from') convertFrom();
        if(lastEdited==='to') convertTo();

        lastFromButton = fromCurrency;
        lastToButton = toCurrency;
    } catch(e){
        console.error('API error', e);
    }
}

function updateRateTexts(){
    if(!rates || !fromCurrency || !toCurrency) return;
    if(rates[fromCurrency] && rates[toCurrency]){
        rateTexts[0].textContent = `1 ${fromCurrency} = ${(rates[toCurrency].value / rates[fromCurrency].value).toFixed(4)} ${toCurrency}`;
        rateTexts[1].textContent = `1 ${toCurrency} = ${(rates[fromCurrency].value / rates[toCurrency].value).toFixed(4)} ${fromCurrency}`;
    }
}


function setupButtons(buttons, type){
    buttons.forEach(btn=>{
        btn.addEventListener('click', ()=>{
            buttons.forEach(b=>{
                b.style.background='white';
                b.style.color='#C6C6C6';
                b.style.border='1px solid #E5E5E5';
            });
            btn.style.background='#833AE0';
            btn.style.color='white';
            btn.style.border='#833AE0';

            if(type==='from') fromCurrency = btn.textContent;
            else toCurrency = btn.textContent;

            updateRateTexts();
            loadRates();

            if(lastEdited==='from') convertFrom();
            if(lastEdited==='to') convertTo();
        });
    });
}

setupButtons(fromButtons,'from');
setupButtons(toButtons,'to');


fromInput.addEventListener('input', ()=>{
    fromInput.value = formatNumber(fromInput.value);
    lastEdited='from';
    if(fromCurrency && toCurrency && navigator.onLine) convertFrom();
    else convertOfflineFrom();
});

toInput.addEventListener('input', ()=>{
    toInput.value = formatNumber(toInput.value);
    lastEdited='to';
    if(fromCurrency && toCurrency && navigator.onLine) convertTo();
    else convertOfflineTo();
});

function convertFrom(){
    if(!rates || !fromCurrency || !toCurrency) return;
    const amount = parseFloat(fromInput.value);
    if(isNaN(amount)){ toInput.value=''; return; }
    const result = (amount / rates[fromCurrency].value) * rates[toCurrency].value;
    toInput.value = result.toFixed(5);
}

function convertTo(){
    if(!rates || !fromCurrency || !toCurrency) return;
    const amount = parseFloat(toInput.value);
    if(isNaN(amount)){ fromInput.value=''; return; }
    const result = (amount / rates[toCurrency].value) * rates[fromCurrency].value;
    fromInput.value = result.toFixed(5);
}

function convertOfflineFrom(){
    if(!fromCurrency || !toCurrency) return;
    if(fromCurrency === toCurrency){
        toInput.value = fromInput.value;
    } else {
        fromInput.value = '0';
        toInput.value = '0';
    }
}

function convertOfflineTo(){
    if(!fromCurrency || !toCurrency) return;
    if(fromCurrency === toCurrency){
        fromInput.value = toInput.value;
    } else {
        fromInput.value = '0';
        toInput.value = '0';
    }
}


window.addEventListener('offline', ()=>{
    statusDiv.textContent='Internet yoxdur';
    statusDiv.style.display='block';
    if(fromCurrency !== toCurrency){
        fromInput.value='0';
        toInput.value='0';
    }
});

window.addEventListener('online', ()=>{
    statusDiv.textContent='Internetə qoşuldu';
    statusDiv.style.display='block';
    setTimeout(()=> statusDiv.style.display='none', 2000);
    loadRates();
});

loadRates();
