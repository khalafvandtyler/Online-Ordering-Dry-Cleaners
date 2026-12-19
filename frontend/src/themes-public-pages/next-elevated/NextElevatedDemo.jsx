import React from "react";
import DemoPage from "@/themes-public-pages/DemoPage";
import NextElevatedItemList from "@/themes-public-pages/next-elevated/NextElevatedItemList";

export default function NextElevatedDemo() {
  return (
    <DemoPage
      themeId="NEXT_ELEVATED"
      ItemListComponent={NextElevatedItemList}
    />
  );
}