import { lazy } from 'react';
import Loadable from 'components/Loadable';

const StoreItemPage = Loadable(lazy(() => import('pages/store-public-page/StoreItemPage')));
const StoreCheckoutPage = Loadable(lazy(() => import('pages/store-public-page/StoreCheckout')));
const StripeCheckoutWrapper = Loadable(lazy(() => import('pages/store-public-page/StripeCheckoutWrapper')));
const OnlineOrderStatusPage = Loadable(lazy(() => import('pages/store-public-page/OnlineOrderStatus')));
const OrderScheduleDelivery = Loadable(lazy(() => import('pages/store-public-page/OrderScheduleDelivery')));
const OrderReviewPage = Loadable(lazy(() => import('pages/store-public-page/OrderReview')));
const ReviewSubmittedPage = Loadable(lazy(() => import('pages/store-public-page/ReviewSubmitted')));
const ErrorPage = Loadable(lazy(() => import('components/ErrorPage')));

const StorePublicPageRoutes = {
    path: '/store',
    errorElement: <ErrorPage />,
    children: [
        {
            path: ':dccoveStoreName',
            element: <StoreItemPage />
        },
        {
            path: ':dccoveStoreName/checkout',
            element: <StoreCheckoutPage />
        },
        {
            path: ':dccoveStoreName/checkout-payment',
            element: <StripeCheckoutWrapper />
        },
        {
            path: ':dccoveStoreName/online-order-status/:orderId',
            element: <OnlineOrderStatusPage />
        },
        {
            path: ':dccoveStoreName/online-order-schedule-delivery/:orderId',
            element: <OrderScheduleDelivery />
        },
        {
            path: ':dccoveStoreName/order-review/:reviewSessionId',
            element: <OrderReviewPage />
        },
        {
            path: ':dccoveStoreName/order-review/:reviewSessionId/order-review-submitted',
            element: <ReviewSubmittedPage />
        }
    ]
};


export default StorePublicPageRoutes;
