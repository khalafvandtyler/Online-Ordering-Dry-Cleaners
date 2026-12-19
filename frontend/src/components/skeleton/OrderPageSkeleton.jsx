import { Card, CardActions, CardContent, CardHeader, Skeleton, Stack, Box } from "@mui/material";
import { useEffect, useState } from "react";

const OrderPageSkeleton = ({ count = 5 }) => {
  const [showSkeleton, setShowSkeleton] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSkeleton(true);
    }, 1);

    return () => clearTimeout(timer);
  }, []);

  if (!showSkeleton) return null;

  return (
    <Stack spacing={0}>
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={index}
          variant="outlined"
          sx={{
            width: "100%",
            marginBottom: 3,
            borderColor: "#e0e0e0",
            boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
            borderRadius: 2,
            p: 0.5,
          }}
        >
          {/* Header */}
          <CardHeader
            title={
              <Box display="flex" alignItems="center" gap={0.5}>
                <Skeleton
                  variant="text"
                  width={85}
                  height={20}
                />

                <Skeleton
                  variant="text"
                  width={130}
                  height={32}
                />
              </Box>
            }
            subheader={
              <Skeleton
                variant="rounded"
                width={150}
                height={28}
                sx={{ mt: 1.5 }}
              />
            }
            action={
              <Skeleton
                variant="circular"
                width={40}
                height={40}
              />
            }
          />

          {/* Actions */}
          <CardActions
            sx={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                marginLeft: "auto",
                display: "flex",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Skeleton
                variant="rounded"
                width={125}
                height={38}
                sx={{ mr: 1 }}
              />
            </Box>
          </CardActions>
        </Card>
      ))}
    </Stack>
  );
};

export default OrderPageSkeleton;