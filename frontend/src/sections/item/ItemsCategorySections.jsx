import { useTranslation } from "react-i18next";
import SectionAccordion from "@/components/cards/SectionAccordion";
import ItemGridSkeleton from "@/components/skeleton/ItemGridSkeleton";
import Box from "@mui/material/Box";

const CATEGORY_CONFIG = [
  {
    key: "dryCleaningItems",
    translationKey: "dccove.item.categories.label.dry_cleaning"
  },
  {
    key: "washAndFoldItems",
    translationKey: "dccove.item.categories.label.wash_and_fold"
  },
  {
    key: "ironingItems",
    translationKey: "dccove.item.categories.label.ironing"
  },
  {
    key: "householdItems",
    translationKey: "dccove.item.categories.label.household"
  },
  {
    key: "alterationsItems",
    translationKey: "dccove.item.categories.label.alterations"
  },
  {
    key: "othersItems",
    translationKey: "dccove.item.categories.label.others"
  },
];

const ItemsCategorySections = ({
  loading,
  items,
  renderGrid,
  skeletonCount = { xs: 2, md: 4, lg: 6 },
  cardWidth = 240,
  sx = {},
}) => {
  const { t, i18n } = useTranslation();

  if (loading) {
    return (
      <ItemGridSkeleton
        sx={sx}
        count={skeletonCount}
        cardWidth={cardWidth}
      />
    );
  }

  return (
    <Box sx={sx}>
      {CATEGORY_CONFIG.map(({ key, translationKey }) => (
        <SectionAccordion
          key={key}
          title={t(translationKey)}
          hasItems={items?.[key]?.length > 0}
        >
          {renderGrid(items?.[key] ?? [])}
        </SectionAccordion>
      ))}
    </Box>
  );
};

export { CATEGORY_CONFIG };
export default ItemsCategorySections;