import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardContent,
  Skeleton,
  Stack,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useEffect, useState } from "react";
import { useMediaQuery, useTheme } from "@mui/material";

const ItemGridSkeleton = ({
  sections = 3,
  count = { xs: 3, md: 4, lg: 6 },
  cardWidth = 240,
  sx = {},
}) => {
  const [showSkeleton, setShowSkeleton] = useState(false);

  const theme = useTheme();

  const isLg = useMediaQuery(theme.breakpoints.up("lg"));
  const isMd = useMediaQuery(theme.breakpoints.up("md"));

  const skeletonCount = isLg
    ? count.lg
    : isMd
      ? count.md
      : count.xs;

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSkeleton(true);
    }, 1);

    return () => clearTimeout(timer);
  }, []);

  if (!showSkeleton) return null;

  return (
    <Stack spacing={3} sx={sx}>
      {Array.from({ length: sections }).map((_, sectionIndex) => (
        <Accordion
          key={sectionIndex}
          defaultExpanded
          sx={{
            mb: 3,
            width: "100%",
            borderRadius: 2,
          }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Skeleton
              variant="text"
              width={180}
              height={36}
            />
          </AccordionSummary>

          <AccordionDetails sx={{ ml: 2, mb: 2 }}>
            <Stack
              direction="row"
              flexWrap="wrap"
              gap={3}
            >
              {Array.from({ length: skeletonCount }).map((_, index) => (
                <Card
                  key={index}
                  sx={{
                    width: cardWidth,
                  }}
                >
                  <CardContent>
                    <Stack spacing={2}>
                      {/* Icon */}
                      <Stack
                        alignItems="center"
                        justifyContent="center"
                        sx={{ mb: 2 }}
                      >
                        <Skeleton
                          variant="rounded"
                          width={64}
                          height={64}
                        />
                      </Stack>

                      {/* Name */}
                      <Skeleton
                        variant="text"
                        width="80%"
                        height={32}
                      />

                      {/* Price */}
                      <Skeleton
                        variant="text"
                        width="60%"
                      />

                      {/* Actions */}
                      <Stack
                        direction="row"
                        spacing={1}
                        pt={1}
                        justifyContent="flex-end"
                      >
                        <Skeleton
                          variant="rounded"
                          width={70}
                          height={32}
                        />
                        <Skeleton
                          variant="rounded"
                          width={70}
                          height={32}
                        />
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </AccordionDetails>
        </Accordion>
      ))}
    </Stack>
  );
};

export default ItemGridSkeleton;