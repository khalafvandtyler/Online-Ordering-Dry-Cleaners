import React from "react";
import DemoPage from "@/themes-public-pages/DemoPage";
import HeroItemList from "@/themes-public-pages/hero/HeroItemList";

export default function HeroDemo() {
  return (
    <DemoPage
      themeId="HERO"
      ItemListComponent={HeroItemList}
    />
  );
}