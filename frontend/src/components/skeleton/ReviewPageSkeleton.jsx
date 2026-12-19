import { Box, Paper, Skeleton, Stack } from "@mui/material";
import { useEffect, useState } from "react";

export default function ReviewPageSkeleton() {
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
      {Array.from({ length: 5 }).map((_, index) => (
        <Paper
          key={index}
          elevation={1}
          sx={{
            p: 3,
            width: "100%",
          }}
        >
          {/* Rating */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{ mb: 3 }}
          >
            <Skeleton
              variant="text"
              width={65}
              height={32}
            />

            <Skeleton
              variant="rounded"
              width={120}
              height={28}
            />
          </Stack>

          {/* Comment */}
          <Stack spacing={0.5} sx={{ mb: 3 }}>
            <Skeleton
              variant="text"
              width="95%"
              height={28}
            />
            <Skeleton
              variant="text"
              width="70%"
              height={28}
            />
          </Stack>

          {/* Metadata */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
          >
            <Skeleton
              variant="rounded"
              width={150}
              height={32}
            />

            <Skeleton
              variant="rounded"
              width={180}
              height={32}
            />
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
}