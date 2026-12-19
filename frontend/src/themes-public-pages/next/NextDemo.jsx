import React from "react";
import DemoPage from "@/themes-public-pages/DemoPage";
import NextItemList from "@/themes-public-pages/next/NextItemList";

export default function NextDemo() {
  return (
    <DemoPage
      themeId="NEXT"
      ItemListComponent={NextItemList}
    />
  );
}