import { type RouteObject } from "react-router-dom";
import { lazy, Suspense } from "react";
import PublicLayout from "@/layouts/publicLayout";
import { guestLoader } from "@/services/guestLoader";

// Lazy loaded pages
const HomePage = lazy(() => import("@/pages/home"));
const LoginPage = lazy(() => import("@/pages/login"));
const NotFoundPage = lazy(() => import("@/pages/not-found"));
const SignupPage = lazy(() => import("@/pages/signup"));
const ForgotPasswordPage = lazy(() => import("@/pages/forgot-password"));
const ResetPasswordPage = lazy(() => import("@/pages/reset-password"));
const GoogleCallback = lazy(() => import("@/pages/google-callback"));
const PublicErrorPage = lazy(() => import("@/pages/public-error"));
const AboutPage = lazy(() => import("@/pages/about"));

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

const publicRoutes: RouteObject[] = [
  {
    path: "/",
    element: <PublicLayout />,
    errorElement: Loadable(PublicErrorPage)({}),
    children: [
      { index: true, element: Loadable(HomePage)({}) },
      { path: "/about", element: Loadable(AboutPage)({}) },
      { path: "*", element: Loadable(NotFoundPage)({}) },
    ],
  },
  
  { path: "/login", element: Loadable(LoginPage)({}), loader: guestLoader },
  { path: "/signup", element: Loadable(SignupPage)({}), loader: guestLoader },
  { path: "/forgot-password", element: Loadable(ForgotPasswordPage)({}) },
  { path: "/reset-password", element: Loadable(ResetPasswordPage)({}) },
  { path: "/api/auth/google/callback", element: Loadable(GoogleCallback)({}) },
];

export default publicRoutes;
