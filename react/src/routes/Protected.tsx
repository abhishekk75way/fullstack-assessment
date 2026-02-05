import type { RouteObject } from "react-router";
import { lazy, Suspense } from "react";
import { authLoader } from "@/services/authLoader";
import AuthLayout from "@/layouts/authLayout";
import AdminLayout from "@/layouts/adminLayout";
import { adminLoader } from "@/services/adminLoader";

// Lazy loaded pages
const AdminPage = lazy(() => import("@/pages/admin"));
const DashboardPage = lazy(() => import("@/pages/dashboard"));
const AnalyticsPage = lazy(() => import("@/pages/analytics"));
const TemplatesPage = lazy(() => import("@/pages/templates"));
const ErrorBoundaryPage = lazy(() => import("@/pages/error-boundary"));

// Loading component
const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', width: '100%' }}>
    <p>Loading...</p>
  </div>
);

const Loadable = <P extends object>(Component: React.ComponentType<P>) => (props: P) => (
  <Suspense fallback={<PageLoader />}>
    <Component {...props} />
  </Suspense>
);

const protectedRoutes: RouteObject[] = [
  {
    loader: authLoader,
    element: <AuthLayout />,
    errorElement: Loadable(ErrorBoundaryPage)({}),
    children: [
      {
        path: "/dashboard",
        element: Loadable(DashboardPage)({}),
      },
      {
        path: "/analytics",
        element: Loadable(AnalyticsPage)({}),
      },
      {
        path: "/templates",
        element: Loadable(TemplatesPage)({}),
      },
    ],
  },
  
  {
    loader: adminLoader,
    element: <AdminLayout />,
    errorElement: Loadable(ErrorBoundaryPage)({}),
    children: [
      {
        path: "/admin",
        element: Loadable(AdminPage)({}),
      },
    ],
  },
];

export default protectedRoutes;
