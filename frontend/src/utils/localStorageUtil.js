import { COUNTRIES_DATA } from "@/resources/countriesData";

function getSafeValueFromLocalStorage(key) {
  const value = localStorage.getItem(key);
  return value && value !== "null" ? value : "";
}

function getOperatorFullName() {
  const firstName = getSafeValueFromLocalStorage("dccove_app_operatorFirstName");
  const lastName = getSafeValueFromLocalStorage("dccove_app_operatorLastName");
  return `${firstName} ${lastName}`.trim();
}

function getOperatorFirstName() {
  const firstName = getSafeValueFromLocalStorage("dccove_app_operatorFirstName");
  return firstName.trim();
}

function getFirstLetterOfOperatorName() {
  const firstName = getSafeValueFromLocalStorage("dccove_app_operatorFirstName");
  return firstName.charAt(0).toUpperCase();
}

function clearAppLocalStorage() {
  const keysToRemove = [];
  const prefix = "dccove_app_";
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(prefix)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((key) => localStorage.removeItem(key));
};

function setAuthInfoInLocalStorageAndNavigateToDashboard(responseData, navigate, i18n) {
  clearAppLocalStorage();
  localStorage.setItem('dccove_app_token', responseData.token);
  localStorage.setItem('dccove_app_storeId', responseData.storeId);
  localStorage.setItem('dccove_app_storeCountry', responseData.storeCountry);
  localStorage.setItem('dccove_app_storeCountryNameCode', responseData.storeCountryNameCode);
  localStorage.setItem('dccove_app_storeRegionCode', responseData.storeRegionCode);
  localStorage.setItem('dccove_app_storeCurrency', responseData.storeCurrency);
  localStorage.setItem('dccove_app_storeLocale', responseData.storeLocale);
  localStorage.setItem('dccove_app_operatorId', responseData.operatorId);
  localStorage.setItem('dccove_app_operatorRole', responseData.role);
  localStorage.setItem('dccove_app_operatorFirstName', responseData.firstName);
  localStorage.setItem('dccove_app_operatorLastName', responseData.lastName);
  localStorage.setItem('dccove_app_operatorLocale', responseData.operatorLocale);
  i18n.changeLanguage(responseData.operatorLocale);
  navigate('/dashboard');
}

function setPublicPageStoreDataInLocalStorage(store, dccoveStoreName) {
  const prefix = `${dccoveStoreName}_PublicPage`;
  localStorage.setItem(`${prefix}StoreId`, store?.id);
  localStorage.setItem(`${prefix}StoreName`, store?.name);
  localStorage.setItem(`${prefix}StoreCity`, store?.address?.city || "");
  localStorage.setItem(`${prefix}StoreState`, store?.address?.state || "");
  localStorage.setItem(`${prefix}StoreCountry`, store?.address?.country || "");
  localStorage.setItem(`${prefix}StoreRegionCode`, store?.regionCode || COUNTRIES_DATA[store?.address?.country]?.regionCode || "");
  localStorage.setItem(`${prefix}StoreCountryCode`, store?.countryCode || COUNTRIES_DATA[store?.address?.country]?.code || "");
  localStorage.setItem(`${prefix}StoreTimeZone`, store?.timeZone || "");
  localStorage.setItem(`${prefix}StoreThemeId`, store?.themeId || "");
  localStorage.setItem(`${prefix}StoreThemePrimaryColor`, store?.themePrimaryColor || "");
  localStorage.setItem(`${prefix}StoreThemeFontFamily`, store?.themeFontFamily || "");
  localStorage.setItem(`${prefix}StoreLocale`, store?.locale || "");
}

export default { getOperatorFullName, getOperatorFirstName, getFirstLetterOfOperatorName, clearAppLocalStorage,
   setAuthInfoInLocalStorageAndNavigateToDashboard, setPublicPageStoreDataInLocalStorage};