import { Box, Card, CardContent, Skeleton, Stack, Divider } from "@mui/material";
import { useEffect, useState } from "react";

export default function PayoutPageSkeleton() {

    const [showSkeleton, setShowSkeleton] = useState(false);

    useEffect(() => {
    const timer = setTimeout(() => {
        setShowSkeleton(true);
    }, 1);

    return () => clearTimeout(timer);
    }, []);

    if (!showSkeleton) return null;

  return (
    <Stack spacing={2}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Card
          key={index}
          elevation={0}
          sx={{
            border: "1px solid #e0e0e0",
            borderRadius: 2,
            width: "100%",
          }}
        >
          <CardContent>
            {/* Order number + status */}
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={2}
            >
              <Box>
                <Skeleton
                  variant="text"
                  width={100}
                  height={20}
                />

                <Skeleton
                  variant="text"
                  width={140}
                  height={36}
                />
              </Box>

              <Skeleton
                variant="rounded"
                width={75}
                height={24}
              />
            </Stack>

            <Divider sx={{ my: 2 }} />

            {/* Payout details */}
            <Stack spacing={1.5}>
              {/* Amount */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
                spacing={2}
              >
                <Skeleton
                  variant="text"
                  width={70}
                  height={28}
                />

                <Skeleton
                  variant="text"
                  width={130}
                  height={36}
                />
              </Stack>

              {/* Initiated */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={2}
              >
                <Skeleton
                  variant="text"
                  width={70}
                  height={26}
                />

                <Skeleton
                  variant="text"
                  width={150}
                  height={26}
                />
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}