import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  Grid,
  Skeleton,
  Stack,
} from "@mui/material";

const TILE_SIZE = { xs: 12, xl: 6, xxl: 4 };

const AnalyticsPageSkeleton = () => {
  const [showSkeleton, setShowSkeleton] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSkeleton(true);
    }, 1);

    return () => clearTimeout(timer);
  }, []);

  if (!showSkeleton) return null;

  return (
    <Stack spacing={3}>
      <Grid
        container
        rowSpacing={3}
        columnSpacing={3}
      >
        {/* Statistic Tiles */}
        {Array.from({ length: 6 }).map((_, index) => (
          <Grid
            key={index}
            size={TILE_SIZE}
          >
            <AnalyticsTileSkeleton />
          </Grid>
        ))}

        {/* Date Range Charts */}
        <Grid
          size={{ xs: 12 }}
          sx={{ mt: 1 }}
        >
          <Grid
            container
            rowSpacing={4}
            columnSpacing={3}
          >
            {Array.from({ length: 4 }).map((_, index) => (
              <Grid
                key={index}
                size={{ xs: 12, xxl: 6 }}
              >
                <DateRangeChartSkeleton />
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Bottom Charts */}
        <Grid
          size={{ xs: 12, lg: 6 }}
          sx={{ mt: 1 }}
        >
          <ChartSkeleton />
        </Grid>

        <Grid
          size={{ xs: 12, lg: 6 }}
          sx={{ mt: 1 }}
        >
          <ChartSkeleton />
        </Grid>
      </Grid>
    </Stack>
  );
};

const AnalyticsTileSkeleton = () => {
  return (
    <Card
      variant="outlined"
      sx={{
        width: "100%",
        borderRadius: 2,
        p: 2.5,
      }}
    >
      <Stack spacing={0.5}>
        <Skeleton
          variant="text"
          width="45%"
          height={26}
        />

        <Skeleton
          variant="text"
          width="35%"
          height={44}
        />
      </Stack>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{ mt: 2 }}
      >
        <Skeleton
          variant="rounded"
          width={155}
          height={32}
        />

        <Skeleton
          variant="rounded"
          width={145}
          height={32}
        />

        <Skeleton
          variant="rounded"
          width={65}
          height={32}
        />
      </Stack>
    </Card>
  );
};

const DateRangeChartSkeleton = () => {
  return (
    <Box sx={{ width: "100%" }}>
      {/* Chart header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          mb: 1,
        }}
      >
        <Skeleton
          variant="text"
          width={90}
          height={32}
        />

        <Skeleton
          variant="rounded"
          width={105}
          height={40}
        />
      </Box>

      {/* Chart */}
      <Card
        variant="outlined"
        sx={{
          width: "100%",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            p: 2.5,
            height: 330,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Total */}
          <Skeleton
            variant="text"
            width={130}
            height={28}
          />

          {/* Fake chart */}
          <Box
            sx={{
              flex: 1,
              mt: 2,
              display: "flex",
              alignItems: "flex-end",
              gap: { xs: 0.5, sm: 1 },
            }}
          >
            {[35, 55, 42, 70, 50, 82, 62, 75, 48, 68, 58, 78].map(
              (height, index) => (
                <Skeleton
                  key={index}
                  variant="rounded"
                  width="100%"
                  height={`${height}%`}
                  sx={{
                    transform: "none",
                    flex: 1,
                  }}
                />
              )
            )}
          </Box>

          {/* X-axis */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mt: 1,
            }}
          >
            {Array.from({ length: 7 }).map((_, index) => (
              <Skeleton
                key={index}
                variant="text"
                width={28}
                height={18}
              />
            ))}
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

const ChartSkeleton = () => {
  return (
    <Card
      variant="outlined"
      sx={{
        width: "100%",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          height: 360,
          p: 2.5,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Chart title */}
        <Skeleton
          variant="text"
          width={130}
          height={30}
        />

        {/* Chart body */}
        <Box
          sx={{
            flex: 1,
            mt: 2,
            display: "flex",
            alignItems: "flex-end",
            gap: 1,
          }}
        >
          {[45, 65, 35, 75, 55, 85, 60, 72, 48, 68, 58, 78].map(
            (height, index) => (
              <Skeleton
                key={index}
                variant="rounded"
                width="100%"
                height={`${height}%`}
                sx={{
                  transform: "none",
                  flex: 1,
                }}
              />
            )
          )}
        </Box>

        {/* X-axis */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            mt: 1,
          }}
        >
          {Array.from({ length: 7 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="text"
              width={30}
              height={18}
            />
          ))}
        </Box>
      </Box>
    </Card>
  );
};

export default AnalyticsPageSkeleton;