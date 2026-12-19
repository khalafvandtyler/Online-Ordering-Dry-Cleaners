import ItemList from "@/themes-public-pages/ItemList";
import { alpha } from "@mui/material/styles";

export default function NextItemList(props) {
  return (
    <ItemList
      {...props}
      cardSx={{
        flex: "0 0 240px",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        backgroundColor: "background.paper",
      }}
      iconBoxSx={{
        position: "relative",
        height: 140,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: (theme) =>
          `linear-gradient(
            135deg,
            ${alpha(
              theme.palette.primary.main,
              0.08
            )},
            ${alpha(
              theme.palette.primary.main,
              0.02
            )}
          )`
      }}
      iconSx={{
        width: 82,
        height: 82,
        flexShrink: 0,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.paper",
        color: "primary.main",
        boxShadow:
          "0 6px 20px rgba(0,0,0,0.06)",
      }}
    />
  );
}