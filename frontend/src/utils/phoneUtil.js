import { parsePhoneNumberFromString } from "libphonenumber-js";

function parsePhone(phone) {
  if (!phone) return null;
  const parsedPhone = parsePhoneNumberFromString(phone);
  if (!parsedPhone) return null;
  return {
    isValid: parsedPhone.isValid(),
    country: parsedPhone.country || null, // e.g. "US"
    e164: parsedPhone.number, // e.g. +16473455678
    national: parsedPhone.formatNational(), // e.g. (647) 345-5678
    international: parsedPhone.formatInternational(), // e.g. +1 647 345 5678,
    countryCallingCode: parsedPhone.countryCallingCode // e.g. 1
  };
};

// e.g. +16473455678
function normalizeToE164PhoneNumber(phone) {
  const parsed = parsePhone(phone);
  return parsed?.e164 || "";
};

// e.g. (647) 345-5678
function normalizeToNationalPhoneNumber(phone) {
  const parsed = parsePhone(phone);
  return parsed?.national || "";
};

// e.g. +1 647 345 5678
function normalizeToInternationalPhoneNumber(phone) {
  const parsed = parsePhone(phone);
  return parsed?.international || "";
};

function isPhoneValid(phone) {
  const parsed = parsePhone(phone);
  return parsed?.isValid;
};

export default { normalizeToE164PhoneNumber, normalizeToNationalPhoneNumber, normalizeToInternationalPhoneNumber, isPhoneValid };