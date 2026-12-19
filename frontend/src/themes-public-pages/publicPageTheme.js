import { createStoreTheme } from "@/themes-public-pages/storeThemeConfig";

import NextItemList from "@/themes-public-pages/next/NextItemList";
import NextElevatedItemList from "@/themes-public-pages/next-elevated/NextElevatedItemList";
import HeroItemList from "@/themes-public-pages/hero/HeroItemList";
import HeroElevatedItemList from "@/themes-public-pages/hero-elevated/HeroElevatedItemList";
import BasicItemList from "@/themes-public-pages/basic/BasicItemList";
import BasicElevatedItemList from "@/themes-public-pages/basic-elevated/BasicElevatedItemList";

export const THEMES = [
  {
    value: "NEXT",
    label: "dccove.themes.label.next",
    demo: "/demo/next",
  },
  {
    value: "NEXT_ELEVATED",
    label: "dccove.themes.label.next_elevated",
    demo: "/demo/next-elevated",
  },
  {
    value: "HERO",
    label: "dccove.themes.label.hero",
    demo: "/demo/hero",
  },
  {
    value: "HERO_ELEVATED",
    label: "dccove.themes.label.hero_elevated",
    demo: "/demo/hero-elevated",
  },
  {
    value: "BASIC",
    label: "dccove.themes.label.basic",
    demo: "/demo/basic",
  },
  {
    value: "BASIC_ELEVATED",
    label: "dccove.themes.label.basic_elevated",
    demo: "/demo/basic-elevated",
  },

];

const THEME_MAP = {
  NEXT: {
    ThemeItemList: NextItemList,
  },
  NEXT_ELEVATED: {
    ThemeItemList: NextElevatedItemList,
  },
  HERO: {
    ThemeItemList: HeroItemList,
  },
  HERO_ELEVATED: {
    ThemeItemList: HeroElevatedItemList,
  },
  BASIC: {
    ThemeItemList: BasicItemList,
  },
  BASIC_ELEVATED: {
    ThemeItemList: BasicElevatedItemList,
  },
};

const DEFAULT_THEME_ID = "NEXT";

export const getPublicPageThemeId = (dccoveStoreName) => {
  return (
    localStorage.getItem(`${dccoveStoreName}_PublicPageStoreThemeId`) || DEFAULT_THEME_ID
  );
};

export const getPublicPageThemeComponents = (dccoveStoreName) => {
  const themeId = getPublicPageThemeId(dccoveStoreName);
  return THEME_MAP[themeId] || THEME_MAP[DEFAULT_THEME_ID];
};

export const createPublicPageTheme = (dccoveStoreName) => {
  return createStoreTheme({
    themeId: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreThemeId`),
    themePrimaryColor: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreThemePrimaryColor`),
    themeFontFamily: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreThemeFontFamily`)
  });
};