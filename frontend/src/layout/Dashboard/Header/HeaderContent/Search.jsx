import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  Box,
  FormControl,
  OutlinedInput,
  InputAdornment,
  IconButton
} from "@mui/material";
import { SearchOutlined, Close } from "@mui/icons-material";
import { useSearch } from "@/context/SearchContext";
import { useTranslation } from 'react-i18next';
import { useMatches } from "react-router-dom";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

export default function Search() {
  const { search, resetSearch } = useSearch();
  const [value, setValue] = useState("");
  const location = useLocation();
  const { t } = useTranslation();
  const matches = useMatches();
  const theme = useTheme();

  const isSmallOrMediumScreen = useMediaQuery(theme.breakpoints.down("md"));
  const searchPlaceholderKey = matches.slice().reverse().find((m) => m.handle?.searchPlaceholderKey)?.handle?.searchPlaceholderKey;
  const searchPlaceholder = (searchPlaceholderKey && !isSmallOrMediumScreen) ? t(searchPlaceholderKey, "Search") : t("dccove.search.bar.placeholder", "Search");

  // Reset search UI + state when route changes
  useEffect(() => {
    setValue("");
    resetSearch();
  }, [location.pathname, resetSearch]);

  // Debounced search while typing
  useEffect(() => {
    const delay = setTimeout(() => {
      const trimmed = value?.trim();
      if (!trimmed) {
        resetSearch();
      } else {
        search(trimmed);
      }
    }, 100);

    return () => clearTimeout(delay);
  }, [value, search]);

  const handleClear = () => {
    setValue("");
    resetSearch();
  };

  return (
    searchPlaceholderKey ? (
      <Box sx={{ width: "100%", ml: 1 }}>
        <FormControl sx={{ width: { xs: "90%", sm: "50%" } }}>
          <OutlinedInput
            size="small"
            placeholder={searchPlaceholder}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <SearchOutlined />
              </InputAdornment>
            }
            endAdornment={
              value && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={handleClear}
                    aria-label="clear search"
                    edge="end"
                  >
                    <Close fontSize="small" />
                  </IconButton>
                </InputAdornment>
              )
            }
          />
        </FormControl>
      </Box>
    ) : null
  );
}