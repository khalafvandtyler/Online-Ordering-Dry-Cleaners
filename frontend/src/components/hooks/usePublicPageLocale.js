import { useCallback } from "react";
import { useTranslation } from "react-i18next";

const usePublicPageLocale = () => {
  const { i18n } = useTranslation();

  const changePublicPageLocale = useCallback(
    (locale) => {
      if (locale && locale !== i18n.language) {
        i18n.changeLanguage(locale);
      }
    },
    [i18n]
  );

  return changePublicPageLocale;
};

export default usePublicPageLocale;
