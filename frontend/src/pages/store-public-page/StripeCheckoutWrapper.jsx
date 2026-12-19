import { useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import StripeCheckoutPage from '@/pages/store-public-page/StripeCheckout';
import { useTranslation } from 'react-i18next';
import usePublicPageLocale from "@/components/hooks/usePublicPageLocale";
import localeUtil from "@/utils/localeUtil";

const StripeCheckoutWrapper = () => {
    const { dccoveStoreName } = useParams();
    const region = localStorage.getItem(`${dccoveStoreName}_PublicPageStoreRegionCode`);
    const { t, i18n } = useTranslation();
    const changePublicPageLocale = usePublicPageLocale();

    useEffect(() => {
        changePublicPageLocale(localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n));
    }, [dccoveStoreName, i18n]);

    const stripePromise = useMemo(() => {
        const STRIPE_PUBLISHABLE_KEYS = JSON.parse(
            import.meta.env.VITE_STRIPE_PUBLISHABLE_KEYS
        );
        const key = STRIPE_PUBLISHABLE_KEYS[region];
        if (!key) {
            throw new Error('Missing Stripe key');
        }
        return loadStripe(key);
    }, [region]);

    const stripeLocale = useMemo(() => {
        const locale = i18n.language?.toLowerCase();
        // Stripe expects values such as: en, fr, de
        return locale?.split('-')[0] || 'en';
    }, [i18n.language]);

    return (
        <Elements
            stripe={stripePromise}
            options={{
                locale: stripeLocale,
            }}
        >
            <StripeCheckoutPage />
        </Elements>
    );
};

export default StripeCheckoutWrapper;
