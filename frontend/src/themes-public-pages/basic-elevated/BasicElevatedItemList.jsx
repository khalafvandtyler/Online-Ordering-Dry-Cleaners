import ItemList from "@/themes-public-pages/ItemList";

export default function BasicElevatedItemList(props) {
  return <ItemList 
    {...props}
    cardSx={{
      transition: "all 0.3s ease",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: 4,
      }
    }}
    iconSx={{
      pt: 3
    }}
  />;
}