import { lazy } from 'react';
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/Dashboard')));
const ItemGrid = Loadable(lazy(() => import('pages/item/Item')));
const StoreFinancials = Loadable(lazy(() => import('pages/main/StoreFinancials')));
const OnlineOrder = Loadable(lazy(() => import('pages/order/OnlineOrder')));
const Analytic = Loadable(lazy(() => import('pages/analytic/Analytic')));
const OperatorGrid = Loadable(lazy(() => import('pages/operator/Operator')));
const DiscountGrid = Loadable(lazy(() => import('pages/discount/Discount')));
const PayoutGrid = Loadable(lazy(() => import('pages/payout/Payout')));
const ReviewGrid = Loadable(lazy(() => import('pages/review/Review')));
const WebsitePage = Loadable(lazy(() => import('pages/store/Website')));
const StorePage = Loadable(lazy(() => import('pages/store/Store')));
const ErrorPage = Loadable(lazy(() => import('components/ErrorPage')));

const DrawerRoutes = {
  path: '/',
  element: <DashboardLayout />,
  errorElement: <ErrorPage />,
  children: [
    {
      path: 'dashboard',
      element: <DashboardDefault />
    },
    {
      path: 'orders',
      element: <OnlineOrder />,
      handle: {
        searchPlaceholderKey: "dccove.search.bar.orders.placeholder"
      }
    },
    {
      path: 'analytics',
      element: <Analytic />
    },
    {
      path: 'items',
      element: <ItemGrid />,
      handle: {
        searchPlaceholderKey: "dccove.search.bar.items.placeholder"
      }
    },
    {
      path: 'operators',
      element: <OperatorGrid />,
      handle: {
        searchPlaceholderKey: "dccove.search.bar.operators.placeholder"
      }
    },
    {
      path: 'financials',
      element: <StoreFinancials />
    },
    {
      path: 'discounts',
      element: <DiscountGrid />,
      handle: {
        searchPlaceholderKey: "dccove.search.bar.discounts.placeholder"
      }
    },
    {
      path: 'payouts',
      element: <PayoutGrid />,
      handle: {
        searchPlaceholderKey: "dccove.search.bar.payouts.placeholder"
      }
    },
    {
      path: 'reviews',
      element: <ReviewGrid />,
      handle: {
        searchPlaceholderKey: "dccove.search.bar.reviews.placeholder"
      }
    },
    {
      path: 'website',
      element: <WebsitePage />
    },
    {
      path: 'store-info',
      element: <StorePage />
    }
  ]
};

export default DrawerRoutes;
