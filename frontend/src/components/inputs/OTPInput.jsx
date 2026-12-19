import React, { useRef, useState, useEffect } from "react";
import { Box } from "@mui/material";

const OTPInput = ({ length = 6, onChange }) => {
  const [code, setCode] = useState("");
  const inputRef = useRef(null);

  // Focus input when component mounts (mobile-friendly)
  useEffect(() => {
    // Delay to ensure input is in DOM
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const handleChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, length);
    setCode(value);
    onChange?.(value);
  };

  const handleFocus = () => {
    inputRef.current?.focus();
  };

  return (
    <Box
      onClick={handleFocus}
      sx={{
        display: "flex",
        gap: { xs: 0.75, sm: 1.25, md: 1.5 },
        width: "100%",
        position: "relative",
      }}
    >
      {/* Hidden input */}
      <input
        ref={inputRef}
        value={code}
        onChange={handleChange}
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9]*"
        style={{
          position: "absolute",
          left: "-9999px",
          width: 1,
          height: 1,
        }}
      />

      {/* OTP Boxes */}
      {Array.from({ length }).map((_, index) => {
        const digit = code[index] || "";
        const isActive = index === code.length;

        return (
          <Box
            key={index}
            sx={{
              flex: "1 1 0",
              aspectRatio: "1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 2,
              border: "2px solid",
              borderColor: isActive ? "primary.main" : "grey.400",
              bgcolor: "background.paper",
              fontSize: {
                xs: "1.2rem",
                sm: "1.4rem",
                md: "1.5rem",
              },
              fontWeight: 600,
              cursor: "text",
              userSelect: "none",
              transition: "all 0.2s ease",
              "&:hover": {
                borderColor: "primary.main",
              },
            }}
          >
            {digit}
          </Box>
        );
      })}
    </Box>
  );
};

export default OTPInput;