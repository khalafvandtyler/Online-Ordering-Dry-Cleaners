import ItemList from "@/themes-public-pages/ItemList";

export default function HeroItemList(props) {
  return (
    <ItemList
      {...props}
      cardSx={{
        display: "flex",
        flexDirection: "column",
        border: "1px solid #e0e0e0",
        borderRadius: 2,
        boxShadow: "none",
      }}
      iconSx={{
        pt: 3
      }}
    />
  );
}