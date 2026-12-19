import React from "react";
import DemoPage from "@/themes-public-pages/DemoPage";
import BasicElevatedItemList from "@/themes-public-pages/basic-elevated/BasicElevatedItemList";

export default function BasicElevatedDemo() {
  return (
    <DemoPage
      themeId="BASIC_ELEVATED"
      ItemListComponent={BasicElevatedItemList}
    />
  );
}