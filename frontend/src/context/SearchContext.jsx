import { createContext, useContext, useState, useCallback } from "react";

const SearchContext = createContext(null);

export function SearchProvider({ children }) {
  const [searchTermQuery, setSearchTermQuery] = useState(null);

  // Called only for real searches
  const search = useCallback((term) => {
    if (!term?.trim()) return;
    setSearchTermQuery(term.trim());
  }, []);

  // Called when you want to clear search state
  const resetSearch = useCallback(() => {
    setSearchTermQuery(null);
  }, []);

  return (
    <SearchContext.Provider
      value={{
        searchTermQuery,
        search,
        resetSearch
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const ctx = useContext(SearchContext);
  if (!ctx) {
    throw new Error("useSearch must be used within SearchProvider");
  }
  return ctx;
}
