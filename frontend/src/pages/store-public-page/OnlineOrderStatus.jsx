import React, {useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import orderStatusWebSocketService from "@/api/orderStatusWebSocketService";
import orderService from "@/api/orderService";
import {
  useMediaQuery,
  useTheme,
  Box,
  Typography,
  Stepper,
  Step,
  StepLabel,
  StepConnector,
  stepConnectorClasses,
  Paper,
  Stack,
  Button,
  Container,
  Chip,
  alpha,
} from "@mui/material";
import {
  styled,
  keyframes,
} from "@mui/material/styles";
import StorePublicPageWrapper from "@/sections/store/StorePublicPageWrapper";
import Loader from "@/components/Loader";
import OrderNotFound from "@/sections/order/OrderNotFound";
import {
  ORDER_STATUS_STEP_CONFIG,
  ORDER_STATUS_MAP,
} from "@/sections/order/OrderStatusConfig";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import ArrowOutwardOutlinedIcon from "@mui/icons-material/ArrowOutwardOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import RouteOutlinedIcon from "@mui/icons-material/RouteOutlined";
import dateUtil from "@/utils/dateUtil";
import localeUtil from "@/utils/localeUtil";
import { useTranslation } from "react-i18next";
import localStorageUtil from "@/utils/localStorageUtil";
import { ThemeProvider } from "@mui/material/styles";
import { createPublicPageTheme } from "@/themes-public-pages/publicPageTheme";
import usePublicPageLocale from '@/components/hooks/usePublicPageLocale';

const activePulse = keyframes`
  0% {
    box-shadow:
      0 0 0 0 rgba(37, 99, 235, 0.35);
  }
  70% {
    box-shadow:
      0 0 0 10px rgba(37, 99, 235, 0);
  }
  100% {
    box-shadow:
      0 0 0 0 rgba(37, 99, 235, 0);
  }
`;

const HorizontalConnector = styled(StepConnector)(
  ({ theme }) => ({
    [`&.${stepConnectorClasses.alternativeLabel}`]: {
      top: 29,
      left: "calc(-50% + 29px)",
      right: "calc(50% + 29px)",
    },
    [`& .${stepConnectorClasses.line}`]: {
      border: 0,
      height: 4,
      borderRadius: 999,
      background:
        "linear-gradient(90deg, #E0E7FF, #DDD6FE)",
      transition:
        "background 0.4s ease, box-shadow 0.4s ease",
    },
    [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]:
      {
        background:
          "linear-gradient(90deg, #16A34A, #22C55E)",
        boxShadow:
          "0 2px 8px rgba(34,197,94,0.18)",
      },
    [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]:
      {
        background:
          "linear-gradient(90deg, #16A34A, #2563EB)",
        boxShadow:
          "0 2px 8px rgba(37,99,235,0.15)",
      },
    [theme.breakpoints.down("md")]: {
      [`&.${stepConnectorClasses.alternativeLabel}`]: {
        top: 25,
        left: "calc(-50% + 25px)",
        right: "calc(50% + 25px)",
      },
      [`& .${stepConnectorClasses.line}`]: {
        height: 3,
      },
    },
  })
);

const VerticalConnector = styled(StepConnector)(
  ({ theme }) => ({
    [`&.${stepConnectorClasses.root}`]: {
      marginLeft: 20.5,
      width: 3,
      height: 28,
      minHeight: 28,
      flex: "0 0 28px",
      padding: 0,
    },
    [`& .${stepConnectorClasses.line}`]: {
      border: 0,
      width: 3,
      height: 28,
      minHeight: 28,
      borderRadius: 999,
      background:
        "linear-gradient(180deg, #DDD6FE, #E0E7FF)",
      transition:
        "background 0.4s ease",
    },
    [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]:
      {
        background:
          "linear-gradient(180deg, #16A34A, #22C55E)",
        boxShadow:
          "0 1px 5px rgba(34,197,94,0.15)",
      },
    [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]:
      {
        background:
          "linear-gradient(180deg, #16A34A, #2563EB)",
        boxShadow:
          "0 1px 5px rgba(37,99,235,0.15)",
      },
  })
);

export default function OnlineOrderStatus() {
  const [status, setStatus] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const { dccoveStoreName, orderId } = useParams();
  const theme = useTheme();
  const isDesktop = useMediaQuery(
    theme.breakpoints.up("sm")
  );
  const isMobileOrTablet = !isDesktop;
  const [loading, setLoading] = useState(true);
  const [orderNumber, setOrderNumber] = useState("");
  const [pickupTrackingUrl, setPickupTrackingUrl] = useState("");
  const [deliveryTrackingUrl, setDeliveryTrackingUrl] = useState("");
  const [pickupScheduledDateTime, setPickupScheduledDateTime] = useState(null);
  const [deliveryScheduledDateTime, setDeliveryScheduledDateTime] = useState(null);
  const [orderNotFound, setOrderNotFound] = useState(false);
  const { t, i18n } = useTranslation();
  const changePublicPageLocale = usePublicPageLocale();

  const stepsArray = useMemo(() => {
    return Object.entries(
      ORDER_STATUS_STEP_CONFIG
    ).map(([key, step]) => ({
      key,
      label: t(step?.label?.customer),
      icon: step.icon,
    }));
  }, []);

  const getStepIndexFromStatus = (
    statusKey
  ) => {
    if (!statusKey) return -1;
    const statusData =
      ORDER_STATUS_MAP.get(
        statusKey.toUpperCase()
      );
    if (!statusData) return -1;
    return Object.keys(
      ORDER_STATUS_STEP_CONFIG
    ).indexOf(
      statusData.stepKey
    );
  };

  const getReadableStatus = (
    statusKey
  ) => {
    if (!statusKey) return "";
    return (
      t(ORDER_STATUS_MAP.get(statusKey.toUpperCase())?.customer) || ""
    );
  };

  const updateOrderStatusState = (data) => {
    if (!data || !data.status || data.status.trim() === "") {
      setOrderNotFound(true);
      return;
    }
    setOrderNotFound(false);
    const currentStatus = data.status?.toUpperCase() || "";
    setStatus(currentStatus);
    setCurrentStep(getStepIndexFromStatus(currentStatus));
    if (data?.orderNumber) {
      setOrderNumber(data.orderNumber);
    }
    if (data?.pickupTrackingUrl) {
      setPickupTrackingUrl(data.pickupTrackingUrl);
    }
    if (data?.deliveryTrackingUrl) {
      setDeliveryTrackingUrl(data.deliveryTrackingUrl);
    }
    setPickupScheduledDateTime(data.pickupScheduledDateTime || null);
    setDeliveryScheduledDateTime(data.deliveryScheduledDateTime || null);
  };

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const response = await orderService.queryOrderStatus({ dccoveStoreName, orderId });
      if (response?.code === 1010) {
        setOrderNotFound(true);
        return;
      }
      updateOrderStatusState(response?.data);
      localStorageUtil.setPublicPageStoreDataInLocalStorage(response?.data?.store, dccoveStoreName);
      changePublicPageLocale(response?.data?.store?.locale);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!orderId || !dccoveStoreName || ignore) {
      return;
    }
    fetchStatus();
    const callback = (data) => {
      updateOrderStatusState(data);
    };
    orderStatusWebSocketService.subscribeToOrderStatus(orderId, callback);
    return () => {
      orderStatusWebSocketService.unsubscribeFromOrderStatus(orderId, callback);
      ignore = true;
    };
  }, [orderId, dccoveStoreName]);

  const publicPageTheme = useMemo(() =>
    createPublicPageTheme(dccoveStoreName),
  [dccoveStoreName]);

  const COLORS = {
    main: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreThemePrimaryColor`) || "#2563EB",
    green: "#16A34A",
    greenLight: "#4ADE80",
    orange: "#F59E0B",
    cyan: "#0891B2",
  };

  function CustomStepIcon(props) {
    const { icon, active, completed } = props;
    const index = Number(icon) - 1;
    const step = stepsArray[index];
    if (!step) return null;
    return (
      <Box
        sx={{
          width: {
            xs: 44,
            sm: 52,
            md: 58,
          },
          height: {
            xs: 44,
            sm: 52,
            md: 58,
          },
          minWidth: {
            xs: 44,
            sm: 52,
            md: 58,
          },
          minHeight: {
            xs: 44,
            sm: 52,
            md: 58,
          },
          flexShrink: 0,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 3,
          transition: "all 0.3s ease",
          background:
            completed
              ? `linear-gradient(
                  145deg,
                  ${COLORS.green},
                  ${COLORS.greenLight}
                )`
              : active
              ? `linear-gradient(
                  145deg,
                  ${COLORS.main},
                  ${COLORS.main}
                )`
              : `linear-gradient(
                  145deg,
                  #EEF2FF,
                  #F5F3FF
                )`,
          color:
            completed || active
              ? "#fff"
              : COLORS.main,
          border: "3px solid",
          borderColor:
            completed
              ? "#DCFCE7"
              : active
              ? "#DBEAFE"
              : "#EDE9FE",
          boxShadow:
            completed
              ? "0 5px 14px rgba(22,163,74,0.20)"
              : active
              ? "0 6px 20px rgba(37,99,235,0.25)"
              : "0 3px 10px rgba(124,58,237,0.08)",
          animation:
            active
              ? `${activePulse} 2s infinite`
              : "none",
          "& svg": {
            fontSize: {
              xs: 21,
              sm: 25,
              md: 28,
            },
          },
        }}
      >
        {completed ? (
          <CheckCircleRoundedIcon />
        ) : (
          step.icon
        )}
      </Box>
    );
  }

  const TrackingCard = ({
    title,
    description,
    url,
    icon,
    accent,
  }) => {
    const available =
      Boolean(url);

    return (
      <Paper
        elevation={0}
        sx={{
          position: "relative",
          overflow: "hidden",
          flex: 1,
          minWidth: 0,
          width: "100%",
          maxWidth: "100%",
          boxSizing: "border-box",
          p: {
            xs: 2.5,
            sm: 3,
          },
          borderRadius: 4,
          backgroundColor: "background.paper",
          border: "1px solid",
          borderColor: alpha(
            accent,
            0.18
          ),
        }}
      >
        <Stack
          spacing={2.25}
          sx={{
            position: "relative",
            zIndex: 1,
            minWidth: 0,
            width: "100%",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
            sx={{
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: 50,
                height: 50,
                minWidth: 50,
                flexShrink: 0,
                borderRadius: 2.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: accent,
                backgroundColor:
                  alpha(
                    accent,
                    0.09
                  ),
                border: "1px solid",
                borderColor:
                  alpha(
                    accent,
                    0.13
                  ),
              }}
            >
              {icon}
            </Box>

            <Chip
              size="small"
              label={
                available ? t("dccove.order.status.page.live.label"): t("dccove.order.status.page.unavailable.label")
              }
              sx={{
                height: 25,
                maxWidth: "100%",
                fontSize: 10,
                fontWeight: 900,
                letterSpacing: 0.6,
                color:
                  available
                    ? accent
                    : "text.disabled",
                backgroundColor:
                  available
                    ? alpha(
                        accent,
                        0.09
                      )
                    : "action.hover",
                border: "1px solid",
                borderColor:
                  available
                    ? alpha(
                        accent,
                        0.16
                      )
                    : "divider",
              }}
            />
          </Stack>

          <Box
            sx={{
              minWidth: 0,
            }}
          >
            <Typography
              variant="h6"
              fontWeight={850}
              sx={{
                letterSpacing: "-0.3px",
                mb: 0.75,
                overflowWrap: "break-word",
              }}
            >
              {title}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                lineHeight: 1.65,
                overflowWrap: "break-word",
              }}
            >
              {description}
            </Typography>
          </Box>

          <Button
            fullWidth
            variant={
              available
                ? "contained"
                : "outlined"
            }
            disabled={!available}
            href={
              url || undefined
            }
            target="_blank"
            rel="noopener noreferrer"
            endIcon={
              available ? (
                <ArrowOutwardOutlinedIcon />
              ) : null
            }
            sx={{
              minHeight: 47,
              width: "100%",
              maxWidth: "100%",
              borderRadius: 2.5,
              textTransform: "none",
              fontWeight: 800,
              boxSizing: "border-box",
              boxShadow:
                available
                  ? `0 7px 18px ${alpha(
                      accent,
                      0.20
                    )}`
                  : "none",
              ...(available && {
                background:
                  `linear-gradient(
                    135deg,
                    ${accent},
                    ${alpha(
                      accent,
                      0.78
                    )}
                  )`,
                "&:hover": {
                  background:
                    `linear-gradient(
                      135deg,
                      ${accent},
                      ${alpha(
                        accent,
                        0.9
                      )}
                    )`,
                },
              }),
            }}
          >
            {available
              ? t("dccove.order.status.page.open.live.tracking.label")
              : t("dccove.order.status.page.tracking.not.available.label")
            }
          </Button>
        </Stack>
      </Paper>
    );
  };

  if (loading) {
    return <Loader />;
  }

  if (orderNotFound) {
    return <OrderNotFound />;
  }

  return (
    <ThemeProvider
      theme={publicPageTheme}
    >
      <StorePublicPageWrapper>
        <Box
          sx={{
            minHeight: "100vh",
            width: "100%",
            maxWidth: "100%",
            overflowX: "hidden",
            background: "transparent",
            py: {
              xs: 2,
              sm: 3,
              md: 5,
            },
          }}
        >
          <Container
            maxWidth="md"
            sx={{
              width: "100%",
              maxWidth: "960px",
              boxSizing: "border-box",
              px: {
                xs: 1.5,
                sm: 2,
                md: 3,
              },
              mx: "auto",
            }}
          >
            <Box
              sx={{
                textAlign: "center",
                mb: {
                  xs: 3,
                  md: 5,
                },
              }}
            >
              <Box
                sx={{
                  width: {
                    xs: 62,
                    sm: 70,
                  },
                  height: {
                    xs: 62,
                    sm: 70,
                  },
                  mx: "auto",
                  mb: 2,
                  borderRadius: 3.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  background:
                    `linear-gradient(
                      135deg,
                      ${COLORS.main},
                      ${COLORS.main}
                    )`,
                  boxShadow:
                    "0 12px 30px rgba(37,99,235,0.20)",
                }}
              >
                <RouteOutlinedIcon
                  sx={{
                    fontSize: {
                      xs: 31,
                      sm: 36,
                    },
                  }}
                />
              </Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 600,
                  letterSpacing: "-1.5px",
                  fontSize: {
                    xs: "1.7rem",
                    sm: "2rem",
                  },
                  lineHeight: 1.15,
                  mb: 1,
                }}
              >
                {t("dccove.order.status.page.track.your.order.label")}
              </Typography>
            </Box>

            {orderNumber && (<Paper
              elevation={0}
              sx={{
                position: "relative",
                overflow: "hidden",
                width: "100%",
                maxWidth: "100%",
                boxSizing: "border-box",
                p: {
                  xs: 2.5,
                  sm: 3,
                  md: 3.5,
                },
                borderRadius: 4,
                backgroundColor: "background.paper",
                border: "1px solid",
                borderColor: alpha(
                  COLORS.main,
                  0.14
                ),
                boxShadow: "0 14px 45px rgba(37,99,235,0.06)",
                mb: {
                  xs: 3,
                  md: 4,
                },
              }}
            >
              <Stack
                direction={{
                  xs: "column",
                  sm: "row",
                }}
                alignItems={{
                  xs: "flex-start",
                  sm: "center",
                }}
                justifyContent="space-between"
                spacing={2}
                sx={{
                  position: "relative",
                  zIndex: 1,
                  width: "100%",
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    minWidth: 0,
                    maxWidth: "100%",
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    mb={0.75}
                  >
                    <ReceiptLongOutlinedIcon
                      sx={{
                        fontSize: 18,
                        color: COLORS.main,
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={800}
                      sx={{
                        letterSpacing: 1,
                      }}
                    >
                      {t("dccove.generic.order.number.label")}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="h5"
                    fontWeight={900}
                    sx={{
                      letterSpacing: "-0.5px",
                      overflowWrap: "break-word",
                    }}
                  >
                    {orderNumber}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    px: 1.75,
                    py: 0.85,
                    borderRadius: 2.5,
                    maxWidth: "100%",
                    boxSizing: "border-box",
                    background:
                      `linear-gradient(
                        135deg,
                        ${alpha(
                          COLORS.main,
                          0.10
                        )},
                        ${alpha(
                          COLORS.main,
                          0.08
                        )}
                      )`,
                    border: "1px solid",
                    borderColor:
                      alpha(
                        COLORS.main,
                        0.15
                      ),
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        minWidth: 8,
                        borderRadius: "50%",
                        background: COLORS.main,
                        boxShadow:
                          `0 0 0 4px ${alpha(
                            COLORS.main,
                            0.10
                          )}`,
                      }}
                    />

                    <Typography
                      fontWeight={800}
                      fontSize={13}
                      color={
                        COLORS.main
                      }
                      sx={{
                        overflowWrap: "break-word",
                      }}
                    >
                      {getReadableStatus(status)}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>

              {(pickupScheduledDateTime ||
                deliveryScheduledDateTime) && (
                <Stack
                  direction={{
                    xs: "column",
                    sm: "row",
                  }}
                  mt={3}
                  spacing={2}
                  sx={{
                    width: "100%",
                    minWidth: 0,
                  }}
                >
                  {status ===
                    "PICKUP_FROM_CUSTOMER_SCHEDULED" &&
                    pickupScheduledDateTime && (
                      <Box
                        sx={{
                          flex: 1,
                          minWidth: 0,
                          p: 2,
                          borderRadius: 3,
                          background:
                            alpha(
                              COLORS.orange,
                              0.07
                            ),
                          border: "1px solid",
                          borderColor:
                            alpha(
                              COLORS.orange,
                              0.16
                            ),
                        }}
                      >
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                        >
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              minWidth: 40,
                              borderRadius: 2,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: COLORS.orange,
                              background:
                                alpha(
                                  COLORS.orange,
                                  0.12
                                ),
                            }}
                          >
                            <AccessTimeRoundedIcon />
                          </Box>
                          <Box
                            sx={{
                              minWidth: 0,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              fontWeight={800}
                            >
                              {t("dccove.order.status.page.pickup.scheduled.label")}
                            </Typography>
                            <Typography
                              fontWeight={800}
                              sx={{
                                overflowWrap:
                                  "break-word",
                              }}
                            >
                              {dateUtil.fullDateFormatterWithoutTimeZone(
                                pickupScheduledDateTime,
                                localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n)
                              )}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    )}

                  {status ===
                    "PICKUP_FROM_STORE_SCHEDULED" &&
                    deliveryScheduledDateTime && (
                      <Box
                        sx={{
                          flex: 1,
                          minWidth: 0,
                          p: 2,
                          borderRadius: 3,
                          background:
                            alpha(
                              COLORS.cyan,
                              0.07
                            ),
                          border:
                            "1px solid",
                          borderColor:
                            alpha(
                              COLORS.cyan,
                              0.16
                            ),
                        }}
                      >
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                        >
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              minWidth: 40,
                              borderRadius: 2,
                              display:
                                "flex",
                              alignItems:
                                "center",
                              justifyContent:
                                "center",
                              color:
                                COLORS.cyan,
                              background:
                                alpha(
                                  COLORS.cyan,
                                  0.12
                                ),
                            }}
                          >
                            <AccessTimeRoundedIcon />
                          </Box>

                          <Box
                            sx={{
                              minWidth: 0,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              fontWeight={800}
                            >
                              {t("dccove.order.status.page.delivery.scheduled.label")}
                            </Typography>

                            <Typography
                              fontWeight={800}
                              sx={{
                                overflowWrap:
                                  "break-word",
                              }}
                            >
                              {dateUtil.fullDateFormatterWithoutTimeZone(
                                deliveryScheduledDateTime,
                                localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n)
                              )}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    )}
                </Stack>
              )}
            </Paper>)}

            <Box
              sx={{
                mb: {
                  xs: 4,
                  md: 5,
                },
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{
                  mb: 2.5,
                  px: 0.5,
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    minWidth: 42,
                    flexShrink: 0,
                    borderRadius: 2.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      "center",
                    color: "#fff",
                    background:
                      `linear-gradient(
                        135deg,
                        ${COLORS.main},
                        ${COLORS.main}
                      )`,
                    boxShadow:
                      "0 6px 15px rgba(37,99,235,0.16)",
                  }}
                >
                  <LocationOnOutlinedIcon />
                </Box>
                <Box
                  sx={{
                    minWidth: 0,
                  }}
                >
                  <Typography
                    variant="h5"
                    fontWeight={900}
                    sx={{
                      letterSpacing:
                        "-0.5px",
                    }}
                  >
                    {t("dccove.order.status.page.order.journey.label")}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {t("dccove.order.status.page.order.progress.label")}
                  </Typography>
                </Box>
              </Stack>

              <Paper
                elevation={0}
                sx={{
                  width: "100%",
                  maxWidth: "100%",
                  minWidth: 0,
                  boxSizing:
                    "border-box",
                  p: {
                    xs: 1.75,
                    sm: 3,
                    md: 4,
                  },
                  borderRadius: 4,
                  backgroundColor:
                    "background.paper",
                  border: "1px solid",
                  borderColor: alpha(
                    COLORS.main,
                    0.12
                  ),
                  boxShadow:
                    "0 12px 40px rgba(124,58,237,0.045)",
                  overflow: "hidden",
                }}
              >
                <Stepper
                  activeStep={
                    currentStep
                  }
                  orientation={
                    isDesktop
                      ? "horizontal"
                      : "vertical"
                  }
                  alternativeLabel={
                    isDesktop
                  }
                  connector={
                    isDesktop ? (
                      <HorizontalConnector />
                    ) : (
                      <VerticalConnector />
                    )
                  }

                  sx={{
                    width: "100%",
                    maxWidth: "100%",
                    minWidth: 0,
                    boxSizing:
                      "border-box",
                    ...(isMobileOrTablet && {
                      padding: 0,
                      margin: "0 auto",
                      width: "fit-content",
                      maxWidth: "100%",
                      minWidth: 0,
                      "& .MuiStep-root": {
                        padding: 0,
                        margin: 0,
                        minHeight: 0,
                        minWidth: 0,
                        width: "100%",
                        maxWidth: "100%",
                        display: "block",
                        boxSizing: "border-box",
                      },
                      "& .MuiStepLabel-root": {
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                        maxWidth: "100%",
                        minWidth: 0,
                        minHeight: 60,
                        padding: 0,
                        margin: 0,
                        boxSizing: "border-box",
                      },
                      "& .MuiStepLabel-iconContainer": {
                        width: 44,
                        minWidth: 44,
                        maxWidth: 44,
                        height: 44,
                        padding: 0,
                        margin: 0,
                        flex: "0 0 44px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        zIndex: 2,
                      },
                      "& .MuiStepLabel-labelContainer": {
                        flex: "0 1 auto",
                        minWidth: 0,
                        width: "auto",
                        maxWidth: 220,
                        padding: 0,
                        margin: 0,
                        marginLeft: 2,
                        display: "flex",
                        alignItems: "center",
                        boxSizing: "border-box",
                      },
                      "& .MuiStepLabel-label": {
                        margin: 0,
                        padding: 0,
                        minWidth: 0,
                        maxWidth: "100%",
                        fontSize: {
                          xs: 14,
                          sm: 14,
                        },
                        lineHeight: 1.35,
                        fontWeight: 650,
                        color: "text.secondary",
                        textAlign: "left",
                        whiteSpace: "normal",
                        overflowWrap: "anywhere",
                        wordBreak: "normal",
                      },
                      "& .MuiStepLabel-label.Mui-active": {
                        color: COLORS.main,
                        fontWeight: 850,
                      },
                      "& .MuiStepLabel-label.Mui-completed": {
                        color: COLORS.green,
                        fontWeight: 800,
                      },
                      "& .MuiStepConnector-vertical": {
                        marginLeft: 20.5,
                        width: 3,
                        height: 28,
                        minHeight: 28,
                        flex: "0 0 28px",
                        padding: 0,
                        display: "block",
                        position: "relative",
                        zIndex: 1,
                      },
                      "& .MuiStepConnector-vertical .MuiStepConnector-line": {
                        width: 3,
                        height: 28,
                        minHeight: 28,
                        border: 0,
                        margin: 0,
                        padding: 0,
                        borderRadius: 999,
                        background:
                          "linear-gradient(180deg, #DDD6FE, #E0E7FF)",
                      },
                      "& .MuiStepConnector-vertical.Mui-completed .MuiStepConnector-line": {
                        background:
                          "linear-gradient(180deg, #16A34A, #22C55E)",
                        boxShadow:
                          "0 1px 5px rgba(34,197,94,0.15)",
                      },
                      "& .MuiStepConnector-vertical.Mui-active .MuiStepConnector-line": {
                        background:
                          "linear-gradient(180deg, #16A34A, #2563EB)",
                        boxShadow:
                          "0 1px 5px rgba(37,99,235,0.15)",
                      },
                    }),

                    ...(isDesktop && {
                      "& .MuiStep-root": {
                        flex: 1,
                        minWidth: 0,
                        px: 0.5,
                      },

                      "& .MuiStepLabel-root":
                        {
                          width: "100%",
                          minWidth: 0,
                        },

                      "& .MuiStepLabel-labelContainer":
                        {
                          width: "100%",
                          minWidth: 0,
                        },

                      "& .MuiStepLabel-label":
                        {
                          marginTop: 14,
                          fontSize: 13,
                          fontWeight: 650,
                          lineHeight: 1.35,
                          color:
                            "text.secondary",
                          whiteSpace:
                            "normal",
                          overflowWrap:
                            "break-word",
                          textAlign:
                            "center",
                          maxWidth: 150,
                          marginLeft:
                            "auto",
                          marginRight:
                            "auto",
                        },

                      "& .MuiStepLabel-label.Mui-active":
                        {
                          color:
                            COLORS.main,

                          fontWeight:
                            850,
                        },

                      "& .MuiStepLabel-label.Mui-completed":
                        {
                          color:
                            COLORS.green,

                          fontWeight:
                            800,
                        },
                      "& .MuiStepLabel-iconContainer":
                        {
                          padding: 0,
                        },
                    }),
                  }}
                >
                  {stepsArray.map(
                    (step) => (
                      <Step
                        key={step.key}
                      >
                        <StepLabel
                          slots={{
                            stepIcon:
                              CustomStepIcon,
                          }}
                        >
                          <Box
                            sx={{
                              minWidth: 0,
                              width: "100%",
                              maxWidth:
                                "100%",
                              overflow:
                                "hidden",
                              boxSizing:
                                "border-box",
                            }}
                          >
                            <Typography
                              component="span"
                              sx={{
                                display:
                                  "block",
                                fontSize:
                                  "inherit",
                                fontWeight:
                                  "inherit",
                                color:
                                  "inherit",
                                minWidth: 0,
                                maxWidth:
                                  "100%",
                                overflowWrap:
                                  "anywhere",
                                wordBreak:
                                  "normal",
                              }}
                            >
                              {step.label}
                            </Typography>
                          </Box>
                        </StepLabel>
                      </Step>
                    )
                  )}
                </Stepper>
              </Paper>
            </Box>

            <Box
              sx={{
                mb: {
                  xs: 4,
                  md: 5,
                },
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{
                  mb: 2.5,
                  px: 0.5,
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    minWidth: 42,
                    flexShrink: 0,
                    borderRadius: 2.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      "center",
                    color: "#fff",
                    background:
                      `linear-gradient(
                        135deg,
                        ${COLORS.cyan},
                        ${COLORS.main}
                      )`,
                    boxShadow:
                      "0 6px 15px rgba(8,145,178,0.15)",
                  }}
                >
                  <LocalShippingOutlinedIcon />
                </Box>
                <Box
                  sx={{
                    minWidth: 0,
                  }}
                >
                  <Typography
                    variant="h5"
                    fontWeight={900}
                    sx={{
                      letterSpacing:
                        "-0.5px",
                    }}
                  >
                    {t("dccove.order.status.page.live.tracking.label")}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {t("dccove.order.status.page.follow.pickup.delivery.label")}
                  </Typography>
                </Box>
              </Stack>

              <Stack
                direction={{
                  xs: "column",
                  md: "row",
                }}
                spacing={2}
                sx={{
                  width: "100%",
                  maxWidth: "100%",
                  minWidth: 0,
                }}
              >
                <TrackingCard
                  title={t("dccove.order.status.page.pickup.tracking.label")}
                  description={t("dccove.order.status.page.pickup.tracking.description")}
                  url={
                    pickupTrackingUrl
                  }
                  accent={
                    COLORS.orange
                  }
                  icon={
                    <Inventory2OutlinedIcon
                      sx={{
                        fontSize: 27,
                      }}
                    />
                  }
                />

                <TrackingCard
                  title={t("dccove.order.status.page.delivery.tracking.label")}
                  description={t("dccove.order.status.page.delivery.tracking.description")}
                  url={
                    deliveryTrackingUrl
                  }
                  accent={
                    COLORS.main
                  }
                  icon={
                    <LocalShippingOutlinedIcon
                      sx={{
                        fontSize: 27,
                      }}
                    />
                  }
                />
              </Stack>
            </Box>

            <Paper
              elevation={0}
              sx={{
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
                boxSizing:
                  "border-box",
                p: {
                  xs: 2.5,
                  sm: 3,
                },
                borderRadius: 4,
                display: "flex",
                alignItems:
                  "flex-start",
                gap: 2,
                background:
                  `linear-gradient(
                    135deg,
                    ${alpha(
                      COLORS.main,
                      0.045
                    )},
                    ${alpha(
                      COLORS.main,
                      0.035
                    )}
                  )`,
                border: "1px solid",
                borderColor:
                  alpha(
                    COLORS.main,
                    0.13
                  ),
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  minWidth: 44,
                  flexShrink: 0,
                  borderRadius: 2.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent:
                    "center",
                  color:
                    COLORS.main,
                  backgroundColor:
                    alpha(
                      COLORS.main,
                      0.09
                    ),
                  border: "1px solid",
                  borderColor:
                    alpha(
                      COLORS.main,
                      0.14
                    ),
                }}
              >
                <InfoOutlinedIcon />
              </Box>
              <Box
                sx={{
                  minWidth: 0,
                  flex: 1,
                }}
              >
                <Typography
                  fontWeight={850}
                  sx={{
                    mb: 0.5,
                  }}
                >
                  {t("dccove.order.status.page.keep.you.updated.label")}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    lineHeight: 1.7,
                    overflowWrap:
                      "break-word",
                  }}
                >
                  {t("dccove.order.status.page.keep.you.updated.description")}
                </Typography>
              </Box>
            </Paper>
          </Container>
        </Box>
      </StorePublicPageWrapper>
    </ThemeProvider>
  );
}