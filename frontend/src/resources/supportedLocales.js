const supportedLocales = [
  {
    code: "en-US",
    displayName: "English (United States)",
    countryCode: "US",
    countryName: "United States"
  },
  {
    code: "en-CA",
    displayName: "English (Canada)",
    countryCode: "CA",
    countryName: "Canada"
  },
  {
    code: "fr-CA",
    displayName: "Français (Canada)",
    countryCode: "CA",
    countryName: "Canada"
  },
].sort((a, b) => a.countryName.localeCompare(b.countryName));

export function getLocalesByCountryName(countryName) {
  if (!countryName) {
    return [];
  }
  return supportedLocales.filter(
    (locale) => locale.countryName === countryName
  );
}

export default supportedLocales;
