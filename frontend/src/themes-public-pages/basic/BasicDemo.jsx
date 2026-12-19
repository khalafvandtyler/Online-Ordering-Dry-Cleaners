import React from "react";
import DemoPage from "@/themes-public-pages/DemoPage";
import BasicItemList from "@/themes-public-pages/basic/BasicItemList";

export default function BasicDemo() {
  return (
    <DemoPage
      themeId="BASIC"
      ItemListComponent={BasicItemList}
    />
  );
}