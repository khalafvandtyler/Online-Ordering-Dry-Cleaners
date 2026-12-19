
function isSearchingOrFiltering(searchTermQuery, filters) {
    return searchTermQuery?.trim() || (filters && Object.values(filters).some((value) => value !== "" && value != null));
}

export default { isSearchingOrFiltering };