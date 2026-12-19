// material-ui
import { useTheme } from '@mui/material/styles';

// ==============================|| LOGO SVG ||============================== //

export default function LogoMain() {
  const theme = useTheme();

  return (
    <svg
      width="180"
      height="35"
      viewBox="0 0 180 35"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="mainTower"
          x1="9"
          y1="16"
          x2="20"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={theme.palette.primary.main} />
          <stop
            offset="1"
            stopColor={theme.palette.primary.dark}
          />
        </linearGradient>
      </defs>

      {/* ==================== LIGHTHOUSE ==================== */}

      {/* Lighthouse tower */}
      <path
        d="M6 16H22L25 32H3L6 16Z"
        fill="url(#mainTower)"
      />

      {/* Diagonal lighthouse cut */}
      <path
        d="M5 23L23 15L24 19L5 27V23Z"
        fill={theme.palette.background.paper}
      />

      {/* Base */}
      <path
        d="M2 32H26L28 35H0L2 32Z"
        fill={theme.palette.primary.dark}
      />

      {/* Balcony */}
      <path
        d="M4 14H24L26 17H2L4 14Z"
        fill={theme.palette.primary.dark}
      />

      {/* Lantern */}
      <rect
        x="6"
        y="7"
        width="16"
        height="7"
        rx="1"
        fill={theme.palette.primary.dark}
      />

      {/* Lantern light */}
      <rect
        x="9"
        y="9"
        width="10"
        height="4"
        rx="0.5"
        fill={theme.palette.warning.main}
      />

      {/* Lantern frame */}
      <path
        d="M12 9V13M16 9V13"
        stroke={theme.palette.primary.dark}
        strokeWidth="1.5"
      />

      {/* Roof */}
      <path
        d="M3 7L14 1L25 7H3Z"
        fill={theme.palette.primary.dark}
      />

      {/* Top */}
      <rect
        x="12.5"
        y="0"
        width="3"
        height="3"
        rx="1.5"
        fill={theme.palette.primary.dark}
      />

      {/* Window */}
      <path
        d="M10 25C10 22.791 11.791 21 14 21C16.209 21 18 22.791 18 25V28H10V25Z"
        fill={theme.palette.background.paper}
      />

      {/* ==================== DC COVE ==================== */}

      <text
        x="80"
        y="22"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="'Public Sans', sans-serif"
        fontWeight="700"
        fontSize="20"
        fill={theme.palette.primary.dark}
      >
        DC Cove
      </text>
    </svg>
  );
}