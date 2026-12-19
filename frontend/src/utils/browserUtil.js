function getUserBrowserTimeZone() {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
};

export default { getUserBrowserTimeZone };