import React, { useState } from "react";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import { NumericFormat } from "react-number-format";

function getCurrencyFormatConfig(locale, currencyCode) {
  if (!locale || !currencyCode) return null;

  const parts = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
  }).formatToParts(0);

  return {
    symbol: parts.find((p) => p.type === "currency")?.value ?? "",
    position:
      parts.findIndex((p) => p.type === "currency") === 0 ? "start" : "end",
  };
}

function getPercentFormatConfig(locale) {
  if (!locale) {
    return {
      symbol: "%",
      position: "end",
    };
  }

  const parts = new Intl.NumberFormat(locale, {
    style: "percent",
  }).formatToParts(0);

  return {
    symbol: parts.find((p) => p.type === "percentSign")?.value ?? "%",
    position:
      parts.findIndex((p) => p.type === "percentSign") === 0 ? "start" : "end",
  };
}

function getNumberSeparators(locale) {
  if (!locale) return { thousand: ",", decimal: "." };

  const parts = new Intl.NumberFormat(locale).formatToParts(1000.1);

  return {
    thousand: parts.find((p) => p.type === "group")?.value ?? ",",
    decimal: parts.find((p) => p.type === "decimal")?.value ?? ".",
  };
}

export default function NumberField({
  value,
  onChange,
  onBlur,
  error,
  helperText,
  locale,
  currency,
  format = "currency", // "currency" | "percent"
  ...props
}) {
  const [hasInteracted, setHasInteracted] = useState(false);
  const separators = getNumberSeparators(locale);
  const formatConfig = (format === "currency") ? getCurrencyFormatConfig(locale, currency) : getPercentFormatConfig(locale);
  const showAdornment = value || hasInteracted;

  return (
    <NumericFormat
      value={value ?? ""}
      thousandSeparator={separators.thousand}
      decimalSeparator={separators.decimal}
      decimalScale={2}
      allowNegative={false}
      customInput={TextField}
      fullWidth
      onValueChange={(values) => {
        if (values.value === "") {
          onChange(null);
        } else {
          onChange(values.floatValue);
        }
      }}
      onBlur={() => {
        setHasInteracted(true);
        onBlur?.();
      }}
      onFocus={() => setHasInteracted(true)}
      error={error}
      helperText={helperText}
      InputProps={{
        startAdornment:
          showAdornment && formatConfig?.position === "start" ? (
            <InputAdornment position="start">
              {formatConfig.symbol}
            </InputAdornment>
          ) : undefined,
        endAdornment:
          showAdornment && formatConfig?.position === "end" ? (
            <InputAdornment position="end">
              {formatConfig.symbol}
            </InputAdornment>
          ) : undefined,
      }}
      {...props}
    />
  );
}