import { Box, Card, CardContent, Divider, Skeleton } from "@mui/material";
import { useEffect, useState } from "react";

const ROW_MIN_HEIGHT = 96;

const InfoRowSkeleton = ({
  valueWidth = "40%",
  actionWidth = 150,
}) => (
  <>
    <Box
      py={2}
      sx={{
        minHeight: ROW_MIN_HEIGHT,
      }}
      display="flex"
      flexDirection={{ xs: "column", sm: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "stretch", sm: "center" }}
      gap={2}
    >
      <Box sx={{ flex: 1 }}>
        {/* Label */}
        <Skeleton
          variant="text"
          width={150}
          height={24}
        />

        {/* Value */}
        <Skeleton
          variant="text"
          width={valueWidth}
          height={28}
        />
      </Box>

      {/* Update button */}
      <Skeleton
        variant="rounded"
        width={actionWidth}
        height={36}
        sx={{
          flexShrink: 0,
        }}
      />
    </Box>

    <Divider />
  </>
);

const DescriptionSkeleton = () => (
  <>
    <Box
      py={2}
      display="flex"
      flexDirection={{ xs: "column", sm: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "stretch", sm: "center" }}
      gap={2}
    >
      <Box sx={{ flex: 1 }}>
        {/* Label */}
        <Skeleton
          variant="text"
          width={170}
          height={24}
        />

        {/* Description */}
        <Box sx={{ mt: 0.5 }}>
          <Skeleton
            variant="text"
            width="95%"
            height={24}
          />
          <Skeleton
            variant="text"
            width="90%"
            height={24}
          />
          <Skeleton
            variant="text"
            width="65%"
            height={24}
          />
        </Box>
      </Box>

      {/* Update button */}
      <Skeleton
        variant="rounded"
        width={175}
        height={36}
        sx={{
          flexShrink: 0,
        }}
      />
    </Box>

    <Divider />
  </>
);

export default function WebsiteSkeleton() {

    const [showSkeleton, setShowSkeleton] = useState(false);
            
    useEffect(() => {
    const timer = setTimeout(() => {
        setShowSkeleton(true);
    }, 1);

    return () => clearTimeout(timer);
    }, []);

    if (!showSkeleton) return null;
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 800,
      }}
    >
      <Card
        sx={{
          borderRadius: 2,
          overflow: "hidden",
          width: "100%",
        }}
      >
        <CardContent
          sx={{
            p: {
              xs: 2,
              sm: 4,
            },
          }}
        >
          {/* Website Theme */}
          <InfoRowSkeleton
            valueWidth="35%"
            actionWidth={135}
          />

          {/* Website Theme Color */}
          <InfoRowSkeleton
            valueWidth="45%"
            actionWidth={180}
          />

          {/* Website Language */}
          <InfoRowSkeleton
            valueWidth="25%"
            actionWidth={150}
          />

          {/* Website Description */}
          <DescriptionSkeleton />
        </CardContent>
      </Card>
    </Box>
  );
}