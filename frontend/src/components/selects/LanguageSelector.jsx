import TranslateIcon from "@mui/icons-material/Translate";
import { useEffect, useState } from "react";
import { Box, FormControl, MenuItem, Select } from "@mui/material";
import { useTranslation } from "react-i18next";
import supportedLocales from "@/resources/supportedLocales";

const FALLBACK_LOCALE = "en-US";

export default function LanguageSelector({
  defaultLocale,
  onChange,
  sx,
  size = "small",
}) {
  const { i18n } = useTranslation();

  const normalizeLocale = (locale) => {
    if (!locale || typeof locale !== "string") {
        return FALLBACK_LOCALE;
    }
    const [language, region] = locale.split("-");
    if (!language || !region) {
        return FALLBACK_LOCALE;
    }
    return `${language.toLowerCase()}-${region.toUpperCase()}`;
  };

  const getValidLocale = (locale) => {
    const normalizedLocale = normalizeLocale(locale);

    return supportedLocales.some((l) => l.code === normalizedLocale)
        ? normalizedLocale
        : FALLBACK_LOCALE;
  };

  const getInitialLocale = () =>
    getValidLocale(
      defaultLocale ||
        i18n.language ||
        i18n.resolvedLanguage
    );

  const [locale, setLocale] = useState(getInitialLocale);

  useEffect(() => {
    const initialLocale = getInitialLocale();

    setLocale(initialLocale);

    if (i18n.language !== initialLocale) {
      i18n.changeLanguage(initialLocale);
    }
  }, [defaultLocale, i18n]);

  const handleChange = async (event) => {
    const newLocale = getValidLocale(event.target.value);

    setLocale(newLocale);
    await i18n.changeLanguage(newLocale);
    onChange?.(newLocale);
  };

  return (
    <FormControl
      size={size}
      sx={{
        minWidth: 155,
        ...sx,
      }}
    >
      <Select
        value={locale}
        onChange={handleChange}
        displayEmpty
        sx={{
          height: 38,
          borderRadius: 999,
          bgcolor: "background.paper",
          fontSize: 14,
          fontWeight: 500,
          pl: 0.5,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "divider",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "text.secondary",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "primary.main",
            borderWidth: 1,
          },
          "& .MuiSelect-select": {
            display: "flex",
            alignItems: "center",
            gap: 1,
            py: 0.75,
            pr: 4,
          },
        }}
        renderValue={(selected) => (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <TranslateIcon
              sx={{
                fontSize: 18,
                color: "text.secondary",
              }}
            />
            {supportedLocales.find((l) => l.code === selected)?.displayName}
          </Box>
        )}
      >
        {supportedLocales.map((locale) => (
          <MenuItem
            key={locale.code}
            value={locale.code}
          >
            {locale.displayName}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}