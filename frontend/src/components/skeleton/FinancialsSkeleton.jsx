import {
  Card,
  CardContent,
  Skeleton,
  Stack,
} from "@mui/material";
import { useEffect, useState } from "react";

const StoreFinancialsSkeleton = ({}) => {
  const [showSkeleton, setShowSkeleton] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSkeleton(true);
    }, 1);
    return () => clearTimeout(timer);
  }, []);

  if (!showSkeleton) return null;

  return (
    <Card
      sx={{
        mb: 3,
        border: "1px solid #e0e0e0",
        borderRadius: 2,
        boxShadow: "none",
        textAlign: "center",
      }}
    >
      <CardContent>
        <Stack
          spacing={3}
          alignItems="center"
          sx={{
            py: 3,
          }}
        >
          {/* Title */}
          <Skeleton
            variant="text"
            width="50%"
            height={48}
          />

          {/* Description */}
          <Skeleton
            variant="text"
            width="45%"
            height={28}
          />

          {/* Stripe Button */}
          <Skeleton
            variant="rounded"
            width={220}
            height={48}
          />
        </Stack>
      </CardContent>
    </Card>
  );
};

export default StoreFinancialsSkeleton;