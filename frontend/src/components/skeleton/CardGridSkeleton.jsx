import { Card, CardContent, Skeleton, Stack, useMediaQuery, useTheme } from "@mui/material";
import { useEffect, useState } from "react";

const CardGridSkeleton = ({
  count = { xs: 3, md: 4, lg: 6 },
  cardWidth = 300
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
    <Stack
      direction="row"
      flexWrap="wrap"
      gap={3}
      alignItems="flex-start"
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
              {/* Title */}
              <Stack direction="row" spacing={1} alignItems="center">
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="text" width="65%" height={32} />
              </Stack>

              {/* Content */}
              <Skeleton variant="text" width="85%" />
              <Skeleton variant="text" width="70%" />
              <Skeleton variant="text" width="95%" />

              {/* Actions */}
              <Stack
                direction="row"
                spacing={1}
                pt={1}
                justifyContent="flex-end"
              >
                <Skeleton variant="rounded" width={90} height={36} />
                <Skeleton variant="rounded" width={90} height={36} />
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
};

export default CardGridSkeleton;