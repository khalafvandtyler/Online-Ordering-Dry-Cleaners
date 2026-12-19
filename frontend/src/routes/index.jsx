import { createBrowserRouter } from 'react-router-dom';
import DrawerRoutes from './DrawerRoutes';
import ProfileRoutes from './ProfileRoutes';
import AuthRoutes from './AuthRoutes';
import StorePublicPageRoutes from './StorePublicPageRoutes';
import StorePublicPageDemoRoutes from './StorePublicPageDemoRoutes';
import PublicWebsiteRoutes from './PublicWebsiteRoutes';

const router = createBrowserRouter([PublicWebsiteRoutes, DrawerRoutes, ProfileRoutes, AuthRoutes, StorePublicPageRoutes, StorePublicPageDemoRoutes],
    { basename: import.meta.env.VITE_APP_BASE_NAME });

export default router;
