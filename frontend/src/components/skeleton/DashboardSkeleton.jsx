import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardContent,
  Skeleton,
  Grid,
  Stack,
} from "@mui/material";

const DashboardSkeleton = () => {
  const [showSkeleton, setShowSkeleton] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSkeleton(true);
    }, 1);

    return () => clearTimeout(timer);
  }, []);

  if (!showSkeleton) {
    return null;
  }

  return (
    <>
      {/* Store Website Card */}
      <Grid sx={{ mb: 3 }}>
        <Card sx={{ p: 1 }}>
          <CardHeader
            title={
              <Skeleton
                variant="text"
                width={180}
                height={32}
              />
            }
          />

          <CardContent sx={{ mt: 0, pt: 0 }}>
            <Skeleton
              variant="text"
              width="50%"
              height={24}
            />
          </CardContent>
        </Card>
      </Grid>

      {/* Dashboard Cards */}
      {Array.from({ length: 2 }).map((_, index) => (
        <Card
          key={index}
          sx={{
            mb: 3,
            p: 1,
            width: "100%",
          }}
        >
          <CardHeader
            title={
              <Skeleton
                variant="text"
                width={200}
                height={36}
              />
            }
          />

          <CardContent>
            <Grid
              container
              spacing={3}
              justifyContent={{
                xs: "center",
                sm: "flex-start",
              }}
            >
              {Array.from({ length: 6 }).map((_, tileIndex) => (
                <Grid
                  key={tileIndex}
                >
                  <Card
                    sx={{
                      height: 200,
                      width: 200,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Stack
                      spacing={1}
                      alignItems="center"
                      width="100%"
                    >
                      <Skeleton
                        variant="circular"
                        width={36}
                        height={36}
                      />

                      <Skeleton
                        variant="text"
                        width="60%"
                      />

                      <Skeleton
                        variant="text"
                        width="40%"
                        height={28}
                      />
                    </Stack>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      ))}
    </>
  );
};

export default DashboardSkeleton;