import React, { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Typography, Box, Button, Divider, Stack, FormHelperText } from '@mui/material';
import orderService from '@/api/orderService';
import StorePublicPageWrapper from '@/sections/store/StorePublicPageWrapper';
import ScheduleFields from '@/sections/order/ScheduleFields'; 
import Loader from '@/components/Loader';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import validationSchema from '@/utils/validationSchema';
import OrderNotFound from '@/sections/order/OrderNotFound';
import OrderItems from '@/sections/order/OrderItems';
import CustomerInfo from '@/sections/order/CustomerInfo';
import dateUtil from '@/utils/dateUtil';
import CheckIcon from '@mui/icons-material/Check';
import localStorageUtil from '@/utils/localStorageUtil';
import { useTranslation } from 'react-i18next';
import { ThemeProvider } from "@mui/material/styles";
import { createPublicPageTheme } from "@/themes-public-pages/publicPageTheme";
import { DateTime } from "luxon";
import usePublicPageLocale from '@/components/hooks/usePublicPageLocale';

const getSchema = (t) => z.object({
  pickupOrDeliveryOption: z.union([z.enum(["IMMEDIATELY", "SCHEDULED"]), z.undefined()])
  .refine(val => val === "IMMEDIATELY" || val === "SCHEDULED", {
    message: t("dccove.schedule.delivery.page.delivery.option.validation.message")
  }),
  scheduledDate: z.any().nullable()
    .refine((val) => !val || DateTime.isDateTime(val), { message: t("dccove.schedule.delivery.page.scheduled.date.validation.message") })
    .refine((val) => !val || DateTime.fromISO(val).startOf("day") >= DateTime.now().startOf("day"), { message: "dccove.schedule.delivery.page.scheduled.date.past.validation.message" }),
  scheduledTime: z.string().nullable(),
})
.refine((data) => data.pickupOrDeliveryOption !== 'SCHEDULED' || data.scheduledDate, {
  message: t("dccove.schedule.delivery.page.scheduled.date.required.validation.message"),
  path: ['scheduledDate'],
})
.refine((data) => data.pickupOrDeliveryOption !== 'SCHEDULED' || data.scheduledTime, {
  message: t("dccove.schedule.delivery.page.scheduled.time.required.validation.message"),
  path: ['scheduledTime'],
});

export default function OnlineOrderScheduleDelivery() {
    const { dccoveStoreName, orderId } = useParams();
    const navigate = useNavigate();
    const[order, setOrder] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderNotFound, setOrderNotFound] = useState(false);
    const [error, setError] = useState('');
    const { t, i18n } = useTranslation();
    const schema = useMemo(() => getSchema(t), [t]);
    const changePublicPageLocale = usePublicPageLocale();

    const {
        control,
        watch,
        setValue,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(schema),
        mode: 'onTouched',
        reValidateMode: 'onChange',
        defaultValues: {
          pickupOrDeliveryOption: 'SCHEDULED',
          scheduledDate: null,
          scheduledTime: '',
        }
    });

    const FULFILLMENT_LABELS = {
        FULFILLMENT_OPTION: t("dccove.schedule.delivery.page.delivery.option.input.label"),
        IMMEDIATE_FULFILLMENT: t("dccove.schedule.delivery.page.immediate.delivery.input.label"),
        SCHEDULED_FULFILLMENT: t("dccove.schedule.delivery.page.scheduled.delivery.input.label"),
        FULFILLMENT_DATE: t("dccove.schedule.delivery.page.delivery.date.input.label"),
        FULFILLMENT_TIME: t("dccove.schedule.delivery.page.delivery.time.input.label")
    };

    const loadOrder = async () => {
        setLoading(true);
        try {
            const response = await orderService.queryOrderByIdAndByDccoveStoreName({ dccoveStoreName, orderId});
            if (!response?.data) {
                setOrderNotFound(true);
                return;
            }
            setOrder(response.data);
            localStorageUtil.setPublicPageStoreDataInLocalStorage(response?.data?.store, dccoveStoreName);
            changePublicPageLocale(response?.data?.store?.locale);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;
        if (!ignore) {
            loadOrder();
        }

        return () => { ignore = true; };
    }, []);

    const onSubmit = async (data) => {
        setError('');
        setLoading(true);
        const deliveryScheduledDate = dateUtil.buildPickupOrDeliveryScheduledDateTime(data);
        const scheduleDeliveryPayload = {
          deliveryScheduledDate,
          dccoveStoreName,
          orderId
        };
        try {
            const response = await orderService.scheduleDelivery(scheduleDeliveryPayload);
            if (response?.code === 0) {
                navigate(`/store/${dccoveStoreName}/online-order-status/${orderId}`);
            } else {
                setError(t("dccove.generic.error.message"));
            }
        } catch (error) {
            setError(t("dccove.generic.error.message"));
        } finally {
            setLoading(false);
        }
        
    };

    const publicPageTheme = useMemo(
        () => createPublicPageTheme(dccoveStoreName),
    [dccoveStoreName]);

    if (!loading && orderNotFound) {
        return (
          <OrderNotFound />
        );
    }

    return (
        <>
        {loading && <Loader />}
        <ThemeProvider theme={publicPageTheme}>
        <StorePublicPageWrapper>
        <Box sx={{ p: 4, pt: 0 }}>
        
        <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={2}
            >
            <Stack spacing={1} textAlign={{ xs: 'center', sm: 'left' }}>
                <Typography variant="h4" mb={2}>
                    {t("dccove.schedule.delivery.page.schedule.your.delivery.input.label")}
                </Typography>
            </Stack>

            <Button
                variant="contained"
                onClick={handleSubmit(onSubmit)}
                sx={{ alignSelf: { xs: 'center', sm: 'auto' } }}
                size="large"
                startIcon={<CheckIcon />}
            >
                {t("dccove.schedule.delivery.page.confirm.delivery.button.label")}
            </Button>
        </Stack>

        {error && <FormHelperText error sx={{ mt: 2, fontSize: '1rem' }}>{error}</FormHelperText>}

        <Divider sx={{ my: 2 }} />

        <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} mt={4}>
            <Box flex={1} pr={{ md: 3 }}>
                <ScheduleFields control={control} watch={watch} setValue={setValue} setLoading={setLoading} errors={errors} FULFILLMENT_LABELS={FULFILLMENT_LABELS} dccoveStoreName={dccoveStoreName} />
                <Typography variant="subtitle1" mt={2}>{t("dccove.schedule.delivery.page.your.contact.information.input.label")}</Typography>
                <CustomerInfo order={order} />
            </Box>

            <Divider orientation="vertical" flexItem sx={{ display: { xs:'none', md:'block' }, mr:2 }} />

            {order?.orderItems && <OrderItems selectedItems={order.orderItems} />}
        </Box>
        </Box>
        </StorePublicPageWrapper>
        </ThemeProvider>
        </>
    );

  
}
