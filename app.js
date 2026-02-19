const FILING_50 = 150;
const BEP_EUR = 660;
const DEFAULT_COMPANY_SERVICE = 500;
const DELIVERY_KRAKOW_EUR = 500;
const AUCTION_FEE_EXTRA = 50;
let usdToPlnRate = 4.0;

const logisticsByAuction = {
  copart: window.COPART_LOGISTICS || {},
  iaai: window.IAAI_LOGISTICS || {},
};

const auctionFeeRules = {
  copart: [
    { max: 199.99, fee: 205 },
    { max: 299.99, fee: 240 },
    { max: 349.99, fee: 265 },
    { max: 399.99, fee: 280 },
    { max: 449.99, fee: 305 },
    { max: 499.99, fee: 315 },
    { max: 549.99, fee: 340 },
    { max: 599.99, fee: 350 },
    { max: 699.99, fee: 420 },
    { max: 799.99, fee: 445 },
    { max: 899.99, fee: 465 },
    { max: 999.99, fee: 480 },
    { max: 1199.99, fee: 520 },
    { max: 1299.99, fee: 540 },
    { max: 1399.99, fee: 555 },
    { max: 1499.99, fee: 570 },
    { max: 1599.99, fee: 595 },
    { max: 1699.99, fee: 610 },
    { max: 1799.99, fee: 630 },
    { max: 1999.99, fee: 700 },
    { max: 2399.99, fee: 685 },
    { max: 2499.99, fee: 720 },
    { max: 2999.99, fee: 755 },
    { max: 3499.99, fee: 800 },
    { max: 3999.99, fee: 850 },
    { max: 4499.99, fee: 910 },
    { max: 4999.99, fee: 935 },
    { max: 5499.99, fee: 960 },
    { max: 5999.99, fee: 960 },
    { max: 6499.99, fee: 985 },
    { max: 6999.99, fee: 985 },
    { max: 7499.99, fee: 1050 },
    { max: 7999.99, fee: 1050 },
    { max: 8499.99, fee: 1105 },
    { max: 8999.99, fee: 1105 },
    { max: 9999.99, fee: 1105 },
    { max: 10499.99, fee: 1195 },
    { max: 10999.99, fee: 1195 },
    { max: 11499.99, fee: 1195 },
    { max: 11999.99, fee: 1195 },
    { max: 12499.99, fee: 1205 },
    { max: 14999.99, fee: 1220 },
    { max: Infinity, fee: (price) => Math.round(price * 0.06 + 345) },
  ],
  iaai: [
    { max: 199.99, fee: 260 },
    { max: 299.99, fee: 295 },
    { max: 349.99, fee: 320 },
    { max: 399.99, fee: 335 },
    { max: 449.99, fee: 360 },
    { max: 499.99, fee: 370 },
    { max: 549.99, fee: 395 },
    { max: 599.99, fee: 405 },
    { max: 699.99, fee: 405 },
    { max: 799.99, fee: 430 },
    { max: 899.99, fee: 450 },
    { max: 999.99, fee: 465 },
    { max: 1199.99, fee: 505 },
    { max: 1299.99, fee: 525 },
    { max: 1399.99, fee: 540 },
    { max: 1499.99, fee: 555 },
    { max: 1599.99, fee: 580 },
    { max: 1699.99, fee: 595 },
    { max: 1799.99, fee: 615 },
    { max: 1999.99, fee: 635 },
    { max: 2399.99, fee: 670 },
    { max: 2499.99, fee: 705 },
    { max: 2999.99, fee: 740 },
    { max: 3499.99, fee: 785 },
    { max: 3999.99, fee: 835 },
    { max: 4499.99, fee: 895 },
    { max: 4999.99, fee: 920 },
    { max: 5499.99, fee: 970 },
    { max: 5999.99, fee: 970 },
    { max: 6499.99, fee: 1035 },
    { max: 6999.99, fee: 1035 },
    { max: 7499.99, fee: 1090 },
    { max: 7999.99, fee: 1090 },
    { max: 8499.99, fee: 1150 },
    { max: 9999.99, fee: 1150 },
    { max: 11499.99, fee: 1180 },
    { max: 11999.99, fee: 1190 },
    { max: 12499.99, fee: 1205 },
    { max: 14999.99, fee: 1220 },
    { max: Infinity, fee: (price) => Math.round(price * 0.06 + 345) },
  ],
};

const usdFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const numberFormatter = new Intl.NumberFormat('uk-UA', {
  maximumFractionDigits: 0,
});

const elements = {
  carPrice: document.getElementById('carPrice'),
  auctionType: document.getElementById('auctionType'),
  siteName: document.getElementById('siteName'),
  engineVolume: document.getElementById('engineVolume'),
  companyService: document.getElementById('companyService'),
  eurToUsd: document.getElementById('eurToUsd'),
};

const resultRows = document.getElementById('resultRows');
const sValue = document.getElementById('sValue');
const vatValue = document.getElementById('vatValue');
const engineTaxValue = document.getElementById('engineTaxValue');
const customsTotalValue = document.getElementById('customsTotalValue');
const totalPrice = document.getElementById('totalPrice');
const eurRateInfo = document.getElementById('eurRateInfo');

function num(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function formatUsd(value) {
  return usdFormatter.format(Math.round(value));
}

function formatPln(value) {
  return `${numberFormatter.format(Math.round(value))} PLN`;
}

function getAuctionFee(auction, carPrice) {
  const rules = auctionFeeRules[auction] || [];
  const found = rules.find((rule) => carPrice <= rule.max);
  if (!found) return 0;
  return typeof found.fee === 'function' ? found.fee(carPrice) : found.fee;
}

function fillLocationOptions() {
  const auction = elements.auctionType.value;
  const locations = Object.keys(logisticsByAuction[auction] || {}).sort((a, b) =>
    a.localeCompare(b, 'uk-UA')
  );

  elements.siteName.innerHTML = locations
    .map((location) => `<option value="${location}">${location}</option>`)
    .join('');

  if (locations.length > 0) {
    elements.siteName.value = locations[0];
  }
}

function getFreight(auction, location) {
  return Number(logisticsByAuction[auction]?.[location] || 0);
}

function calculate() {
  const carPrice = num(elements.carPrice.value);
  const auction = elements.auctionType.value;
  const location = elements.siteName.value;
  const engineVolume = num(elements.engineVolume.value);
  const eurToUsd = num(elements.eurToUsd.value) || 1;

  const auctionFee = getAuctionFee(auction, carPrice) + AUCTION_FEE_EXTRA;
  const freight = getFreight(auction, location);

  const filingFee = FILING_50;
  const serviceFee = num(elements.companyService.value) || DEFAULT_COMPANY_SERVICE;
  const insurance = (carPrice + auctionFee) * 0.01;
  const bep = BEP_EUR;
  const deliveryKrakow = DELIVERY_KRAKOW_EUR * eurToUsd;

  const base = carPrice + auctionFee;

  // Формула розмитнення користувача.
  const x = base * 0.5;
  const w = x + 900;
  const s = w * 0.1;
  const totalCustomsValue = w + s;
  const vat = totalCustomsValue * 0.21;

  const engineRate = engineVolume <= 2 ? 0.186 : 0.031;
  const engineTaxBase = base * 0.5;
  const engineTax = engineTaxBase * engineRate;

  const customsTotal = s + vat;

  const total =
    carPrice +
    auctionFee +
    freight +
    filingFee +
    serviceFee +
    insurance +
    bep +
    deliveryKrakow +
    customsTotal;

  const pairRows = [
    [
      { label: "Вартість авто", value: carPrice },
      { label: 'Аукціонний збір', value: auctionFee },
    ],
    [
      { label: 'Фрахт', value: freight },
      { label: 'Подача на 50%', value: filingFee },
    ],
    [
      { label: 'БЕП', value: bep, displayValue: '660 EUR' },
      { label: 'Послуга компанії', value: serviceFee },
    ],
    [
      { label: 'Страхування', value: insurance },
      {
        label: 'Доставка в Краків 500€',
        value: deliveryKrakow,
        displayValue: `${formatUsd(deliveryKrakow)} (500 EUR)`,
      },
    ],
  ];

  resultRows.innerHTML = pairRows
    .map(
      (pair) => `
        <div class="pair-row">
          ${pair
            .map(
              (item) => `
                <div class="row">
                  <span class="label">${item.label}</span>
                  <span class="value">${item.displayValue || formatUsd(item.value)}</span>
                </div>`
            )
            .join('')}
        </div>`
    )
    .join('');

  sValue.textContent = formatUsd(s);
  vatValue.textContent = formatUsd(vat);
  engineTaxValue.textContent = `${formatPln(engineTax * usdToPlnRate)} (${(engineRate * 100).toFixed(1)}%)`;
  customsTotalValue.textContent = formatUsd(customsTotal);
  totalPrice.textContent = formatUsd(total);
}

async function syncEurUsdFromPolandOfficialRate() {
  try {
    const [eurRes, usdRes] = await Promise.all([
      fetch('https://api.nbp.pl/api/exchangerates/rates/a/eur/?format=json'),
      fetch('https://api.nbp.pl/api/exchangerates/rates/a/usd/?format=json'),
    ]);

    if (!eurRes.ok || !usdRes.ok) {
      throw new Error('NBP response is not OK');
    }

    const eurData = await eurRes.json();
    const usdData = await usdRes.json();
    const eurMid = Number(eurData?.rates?.[0]?.mid);
    const usdMid = Number(usdData?.rates?.[0]?.mid);
    const rateDate = eurData?.rates?.[0]?.effectiveDate || '';

    if (!Number.isFinite(eurMid) || !Number.isFinite(usdMid) || usdMid <= 0) {
      throw new Error('NBP rate data is invalid');
    }

    const eurToUsd = eurMid / usdMid;
    usdToPlnRate = usdMid;
    elements.eurToUsd.value = eurToUsd.toFixed(4);
    if (eurRateInfo) {
      eurRateInfo.textContent = `Офіційний курс Польщі (NBP) на ${rateDate}: 1 EUR = ${eurToUsd.toFixed(4)} USD`;
    }
    calculate();
  } catch {
    if (eurRateInfo) {
      eurRateInfo.textContent = 'Не вдалося отримати курс NBP. Використовується значення з поля.';
    }
  }
}

['input', 'change'].forEach((eventName) => {
  Object.values(elements).forEach((el) => {
    el.addEventListener(eventName, () => {
      if (el === elements.auctionType) {
        fillLocationOptions();
      }
      calculate();
    });
  });
});

fillLocationOptions();
calculate();
syncEurUsdFromPolandOfficialRate();
