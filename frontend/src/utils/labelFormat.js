
function numberFormatter(amount, locale) {
  if (amount === null || amount === undefined || !locale) return "";
  const formatter = new Intl.NumberFormat(locale, {
    style: "decimal",
    maximumFractionDigits: 2
  });
  return formatter.format(amount);
}

function compactNumberFormatter(amount, locale) {
  if (amount === null || amount === undefined || !locale) return "";
  const formatter = new Intl.NumberFormat(locale, {
    style: "decimal",
    notation: 'compact',
    maximumFractionDigits: 2
  });
  return formatter.format(amount);
}

function numberFormatterWithNoSeparators(amount, locale) {
  if (amount === null || amount === undefined || !locale) return "";
  const formatter = new Intl.NumberFormat(locale, {
    style: "decimal",
    maximumFractionDigits: 2,
    useGrouping: false, //disables thousand separators
  });
  return formatter.format(amount);
}

function moneyFormatter(amount, currencyCode, locale) {
  if (!locale || !currencyCode || amount === null || amount === undefined) return "";
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 2
  }).format(amount);
}

function moneyFormatterWithNoFractionDigits(amount, currencyCode, locale) {
  if (!locale || !currencyCode || amount === null || amount === undefined) return "";
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0
  }).format(amount);
}

function compactMoneyFormatter(amount, currencyCode, locale) {
  if (!locale || !currencyCode || amount === null || amount === undefined) return "";
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    notation: 'compact',
    currency: currencyCode,
    maximumFractionDigits: 1
  }).format(amount);
}

function percentageFormatter(amount, locale) {
  if (amount === null || amount === undefined || !locale) return "";
  const formatter = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 2
  });
  // Intl expects percentages as decimals (e.g., 0.15 for 15%)
  return formatter.format(amount / 100);
}

function getFormattedDiscountLabel(discount, locale, t) {
  const currencyCode = localStorage.getItem("dccove_app_storeCurrency");
  if (!discount?.type || !discount?.amount || !locale || !currencyCode) return "";
  switch (discount.type) {
    case "PERCENTAGE":
      return t("dccove.discount.page.percentage.type.formatted.label", 
        { amount: percentageFormatter(discount.amount, locale) });
    case "FIXED":
      return t("dccove.discount.page.fixed.type.formatted.label",
        { amount: moneyFormatter(discount.amount, currencyCode, locale) });
    default:
      return "";
  }
}

export default { numberFormatter, compactNumberFormatter, moneyFormatter, compactMoneyFormatter, moneyFormatterWithNoFractionDigits,
  percentageFormatter, numberFormatterWithNoSeparators, getFormattedDiscountLabel };