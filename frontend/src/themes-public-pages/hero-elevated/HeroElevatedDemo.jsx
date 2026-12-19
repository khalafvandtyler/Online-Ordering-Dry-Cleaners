import React from "react";
import DemoPage from "@/themes-public-pages/DemoPage";
import HeroElevatedItemList from "@/themes-public-pages/hero-elevated/HeroElevatedItemList";

export default function HeroElevatedDemo() {
  return (
    <DemoPage
      themeId="HERO_ELEVATED"
      ItemListComponent={HeroElevatedItemList}
    />
  );
}