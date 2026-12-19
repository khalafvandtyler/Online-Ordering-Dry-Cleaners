import ItemList from "@/themes-public-pages/ItemList";

export default function BasicItemList(props) {
  return <ItemList 
    {...props}
    iconSx={{
      pt: 3
    }}
  />;
}