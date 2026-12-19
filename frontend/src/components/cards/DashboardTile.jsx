import React from "react";
import { Card, Box, Typography } from "@mui/material";

const DashboardTile = ({
  title,
  value,
  icon,
  color = "#1976d2",
  onClick,
}) => {
  return (
    <Card
      onClick={onClick}
      sx={{
        height: 200,
        width: 200,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid #e0e0e0",
        borderRadius: 2,
        boxShadow: "none"
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          backgroundColor: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 2.5,
        }}
      >
        {icon}
      </Box>

      <Typography
        variant="subtitle1"
        sx={{
            color: "#757575",
            textAlign: "center",
        }}
        >
        {title}
        </Typography>

        <Typography
        variant="h4"
        sx={{
            fontWeight: 700,
            color: "#212121",
            textAlign: "center",
            mt: 1.5,
        }}
        >
        {value}
      </Typography>
    </Card>
  );
};

export default DashboardTile;