function getAdminDashboardCurrentLocale(i18n) {
    return localStorage.getItem("dccove_app_operatorLocale") || i18n?.language || "en-US";
}

function getPublicPageCurrentLocale(dccoveStoreName, i18n) {
    return (
        localStorage.getItem(`${dccoveStoreName}_PublicPageStoreLocale`) ||
        i18n?.language ||
        "en-US"
    );
}

// This is for section pages, as the main page has already set the locale
function getI18NCurrentLocale(i18n) {
    return i18n?.language || "en-US";
}

export default { getAdminDashboardCurrentLocale, getPublicPageCurrentLocale, getI18NCurrentLocale };