import ItemList from "@/themes-public-pages/ItemList";

export default function HeroElevatedItemList(props) {
  return (
    <ItemList
      {...props}
      cardSx={{
        display: "flex",
        flexDirection: "column",
        border: "1px solid #e0e0e0",
        borderRadius: 2,
        boxShadow: "none",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 4,
        }
      }}
      iconSx={{
        pt: 3
      }}
    />
  );
}