import { Box, Card, CardContent, Divider, Skeleton, Stack } from "@mui/material";
import { useEffect, useState } from "react";

const ROW_MIN_HEIGHT = 96;

const InfoRowSkeleton = ({ valueWidth = "45%", actionWidth = 130 }) => (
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
      <Box sx={{ width: "100%" }}>
        {/* Label */}
        <Skeleton
          variant="text"
          width={140}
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

const BusinessHoursSkeleton = () => (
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
      <Box sx={{ width: "100%" }}>
        {/* Label */}
        <Skeleton
          variant="text"
          width={190}
          height={24}
          sx={{ mb: 1 }}
        />

        {/* Business hours */}
        <Stack spacing={0.5}>
          {Array.from({ length: 7 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="text"
              width={index % 2 === 0 ? 220 : 180}
              height={24}
            />
          ))}
        </Stack>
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

const InformationalRowSkeleton = ({
  labelWidth = 150,
  valueWidth = "30%",
  descriptionWidth = "60%",
  descriptionLines = 1,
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
      <Box sx={{ width: "100%" }}>
        {/* Label */}
        <Skeleton
          variant="text"
          width={labelWidth}
          height={24}
          sx={{ mb: 1 }}
        />

        {/* Value */}
        <Skeleton
          variant="text"
          width={valueWidth}
          height={28}
        />

        {/* Info message */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="flex-start"
          sx={{ mt: 1 }}
        >
          <Skeleton
            variant="circular"
            width={20}
            height={20}
            sx={{ flexShrink: 0 }}
          />

          <Box sx={{ width: "100%" }}>
            {Array.from({ length: descriptionLines }).map((_, index) => (
              <Skeleton
                key={index}
                variant="text"
                width={index === descriptionLines - 1 ? descriptionWidth : "80%"}
                height={20}
              />
            ))}
          </Box>
        </Stack>
      </Box>
    </Box>

    <Divider />
  </>
);

export default function StoreSkeleton() {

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
        maxWidth: 900,
      }}
    >
      <Card
        sx={{
          borderRadius: 2,
          boxShadow: 2,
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
          {/* Store Name */}
          <InfoRowSkeleton
            valueWidth="45%"
            actionWidth={125}
          />

          {/* Accepting Orders */}
          <InfoRowSkeleton
            valueWidth="20%"
            actionWidth={175}
          />

          {/* Store Phone */}
          <InfoRowSkeleton
            valueWidth="35%"
            actionWidth={125}
          />

          {/* Store Email */}
          <InfoRowSkeleton
            valueWidth="40%"
            actionWidth={125}
          />

          {/* Business Hours */}
          <BusinessHoursSkeleton />

          {/* Tax Rate */}
          <InformationalRowSkeleton
            labelWidth={130}
            valueWidth="15%"
            descriptionWidth="70%"
          />

          {/* Address */}
          <InformationalRowSkeleton
            labelWidth={130}
            valueWidth="55%"
            descriptionWidth="70%"
          />

          {/* Time Zone */}
          <InformationalRowSkeleton
            labelWidth={130}
            valueWidth="35%"
            descriptionWidth="70%"
          />
        </CardContent>
      </Card>
    </Box>
  );
}