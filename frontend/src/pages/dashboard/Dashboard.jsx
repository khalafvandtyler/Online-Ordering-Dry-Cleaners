import React, { useEffect, useState } from 'react';
import { Link as RouterLink } from "react-router-dom";
import {
  Grid,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Link,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";import PageHeader from '@/components/PageHeader';
import { Trans, useTranslation } from 'react-i18next';
import analyticService from '@/api/analyticService';
import DashboardCard from '@/sections/dashboard/DashboardCard';
import DashboardSkeleton from '@/components/skeleton/DashboardSkeleton';
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

export default function Dashboard() {
    const [storeWebsiteAddress, setStoreWebsiteAddress] = useState("");
    const [ongoingOrdersSummary, setOngoingOrdersSummary] = useState({});
    const [delayedOngoingOrdersSummary, setDelayedOngoingOrdersSummary] = useState({});
    const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(true);
    const [loading, setLoading] = useState(true);
    const { t, i18n} = useTranslation();
    useOperatorLocale();

    const queryDashboard = async () => {
        try {
            setLoading(true);
            const response = await analyticService.queryDashboard();
            setStoreWebsiteAddress(response?.data?.storeWebsiteAddress);
            setOngoingOrdersSummary(response?.data?.ongoingOrdersItemsSummary);
            setDelayedOngoingOrdersSummary(response?.data?.delayedOngoingOrdersItemsSummary);
            setIsOnboardingCompleted(response?.data?.isOnboardingCompleted);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;
        if (!ignore) {
            queryDashboard();
        }
        return () => { ignore = true; };
    }, []);

    return (
        <>
        <PageHeader title={t("dccove.dashboard.page.title")}/>
        {loading ? (
            <DashboardSkeleton />
        ) : (
        <>
            {!isOnboardingCompleted && (
                <Card
                    sx={{
                    mb: 3,
                    border: "1px solid #e0e0e0",
                    borderRadius: 2,
                    boxShadow: "none",
                    }}
                >
                    <Accordion
                    defaultExpanded
                    elevation={0}
                    sx={{
                        "&:before": {
                        display: "none",
                        },
                        boxShadow: "none",
                    }}
                    >
                    <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        sx={{
                        minHeight: 48,
                        "&.Mui-expanded": {
                            minHeight: 48,
                        },
                        "& .MuiAccordionSummary-content": {
                            my: 0,
                        },
                        "& .MuiAccordionSummary-content.Mui-expanded": {
                            my: 0,
                        },
                        }}
                    >
                        <Typography variant="h5">
                            {t("dccove.dashboard.page.onboarding.title")}
                        </Typography>
                    </AccordionSummary>

                    <AccordionDetails>
                        <Stack component="ol" spacing={1} sx={{ pl: 3, m: 0 }}>
                            <Typography component="li" variant="body1">
                            <Trans
                                i18nKey="dccove.dashboard.page.onboarding.set.business.hours"
                                components={{
                                    storeBusinessHours: (
                                        <Link
                                            component={RouterLink}
                                            to="/store-info"
                                            underline="hover"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                        </Link>
                                    )
                                }}
                            />
                            </Typography>

                            <Typography component="li" variant="body1">
                            <Trans
                                i18nKey="dccove.dashboard.page.onboarding.add.store.items"
                                components={{
                                    storeItems: (
                                        <Link
                                            component={RouterLink}
                                            to="/items"
                                            underline="hover"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                        </Link>
                                    )
                                }}
                            />
                            </Typography>
                        </Stack>

                        <Typography variant="body1" sx={{ mt: 2 }}>
                        <Trans
                            i18nKey="dccove.dashboard.page.onboarding.website.info"
                            components={{
                                storeWebsite: (
                                    <Link
                                        href={storeWebsiteAddress}
                                        underline="hover"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                    </Link>
                                ),
                                customizeWebsiteLink: (
                                    <Link
                                        component={RouterLink}
                                        to="/website"
                                        underline="hover"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                    </Link>
                                )
                            }}
                        />
                        </Typography>

                        <Typography variant="body1"  sx={{ mt: 2 }}>
                        <Trans
                            i18nKey="dccove.dashboard.page.onboarding.add.banking.info"
                            components={{
                                financials: (
                                    <Link
                                        component={RouterLink}
                                        to="/financials"
                                        underline="hover"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                    </Link>
                                )
                            }}
                        />
                        </Typography>
                        <Typography variant="body1"  sx={{ mt: 2 }}>
                            {t("dccove.dashboard.page.onboarding.mark.as.done.info")}
                        </Typography>
                    </AccordionDetails>
                    </Accordion>
                </Card>
            )}
            <Grid sx={{ mb: 3 }}>
                <Card sx={{ p: 1 }}>
                    <CardHeader title={t("dccove.dashboard.page.store.website.title")} />
                    <CardContent sx={{ mt: 0, pt: 0 }}>
                        {storeWebsiteAddress && (
                            <Link variant="subtitle1" color="primary" href={storeWebsiteAddress}
                                underline="none" target="_blank" rel="noopener" 
                                sx={{ cursor: 'pointer', '&:hover': {textDecoration: 'underline'}, wordBreak: "normal", overflowWrap: "anywhere"}}
                            >
                                {storeWebsiteAddress.replace(/^https?:\/\//, '')}
                            </Link>
                        )}
                    </CardContent>
                </Card>
            </Grid>
            <Grid>
                <DashboardCard title={t("dccove.dashboard.page.ongoing.orders.title")} statisticsSummary={ongoingOrdersSummary}/>
                <DashboardCard title={t("dccove.dashboard.page.orders.taking.longer.title")} statisticsSummary={delayedOngoingOrdersSummary}/>
            </Grid>     
        </>)}
        </>
    );
}
