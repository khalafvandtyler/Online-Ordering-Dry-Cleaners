import { Box, Card, CardContent, Divider, Skeleton, Stack } from "@mui/material";
import { useEffect, useState } from "react";

const ROW_MIN_HEIGHT = 96;

export default function ProfileSkeleton() {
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
        mt: 0,
      }}
    >
      <Card
        sx={{
          borderRadius: 2,
          boxShadow: 2,
          overflow: "hidden",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* First Name */}
          <Box
            py={2}
            sx={{
              minHeight: ROW_MIN_HEIGHT,
            }}
          >
            <Skeleton variant="text" width={90} height={24} />
            <Skeleton variant="text" width="45%" height={30} />
          </Box>
          <Divider />

          {/* Last Name */}
          <Box
            py={2}
            sx={{
              minHeight: ROW_MIN_HEIGHT,
            }}
          >
            <Skeleton variant="text" width={85} height={24} />
            <Skeleton variant="text" width="50%" height={30} />
          </Box>
          <Divider />

          {/* Role */}
          <Box
            py={2}
            sx={{
              minHeight: ROW_MIN_HEIGHT,
            }}
          >
            <Skeleton variant="text" width={45} height={24} />
            <Skeleton variant="text" width="35%" height={30} />
          </Box>
          <Divider />

          {/* Email */}
          <Box
            py={2}
            sx={{
              minHeight: ROW_MIN_HEIGHT,
            }}
          >
            <Skeleton variant="text" width={55} height={24} />
            <Skeleton variant="text" width="65%" height={30} />
          </Box>
          <Divider />

          {/* Language */}
          <Box
            py={2}
            sx={{
              minHeight: ROW_MIN_HEIGHT,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "stretch", sm: "center" },
              gap: 2,
            }}
          >
            <Box>
              <Skeleton variant="text" width={70} height={24} />
              <Skeleton variant="text" width={120} height={30} />
            </Box>

            <Skeleton
              variant="rounded"
              width={145}
              height={40}
            />
          </Box>
          <Divider />

          {/* Phone */}
          <Box
            py={2}
            sx={{
              minHeight: ROW_MIN_HEIGHT,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "stretch", sm: "center" },
              gap: 2,
            }}
          >
            <Box>
              <Skeleton variant="text" width={55} height={24} />
              <Skeleton variant="text" width={180} height={30} />
            </Box>

            <Skeleton
              variant="rounded"
              width={125}
              height={40}
            />
          </Box>
          <Divider />
        </CardContent>
      </Card>
    </Box>
  );
}