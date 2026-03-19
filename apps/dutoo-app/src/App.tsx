import { lazy, Suspense } from "react"; // Adicionado Suspense e lazy
import { createBrowserRouter } from "react-router-dom";
import { SidebarLayout } from "./components/SidebarLayout/SidebarLayout";
import { GuestOnlyRouters } from "./routers/guestOnlyRouters";
import { PrivateRouters } from "./routers/privateRouters";

// Páginas carregadas sob demanda
const CheckoutPlanes = lazy(() => import("./pages/checkout/CheckoutPlanes"));
const ConfirmEmail = lazy(() => import("./pages/confirmEmail/ConfirmEmail"));
const CreditsStatementPage = lazy(
  () => import("./pages/creditsStatement/CreditsStatementPage"),
);
const Dashboard = lazy(() =>
  import("./pages/dashboard/Dashboad").then((module) => ({
    default: module.Dashboard,
  })),
);
const DetalheSolicitacao = lazy(() =>
  import("./pages/detalheSolicitacao/DetalheSolicitacao").then((module) => ({
    default: module.DetalheSolicitacao,
  })),
);
const ForgotPassword = lazy(
  () => import("./pages/ForgotPassword/ForgotPassword"),
);
const Login = lazy(() => import("./pages/login"));
const AppLogistica = lazy(() => import("./pages/maps/RotaAntt"));
const MesaTrabalho = lazy(() =>
  import("./pages/mesaTrabalho/MesaTrabalho").then((module) => ({
    default: module.MesaTrabalho,
  })),
);
const NotFound = lazy(() =>
  import("./pages/notFound").then((module) => ({ default: module.NotFound })),
);
const OperationsStatementPage = lazy(
  () => import("./pages/OperationsStatement/OperationsStatementPage"),
);
const ProfilePage = lazy(() => import("./pages/profile/ProfilePage"));
const RegisterPage = lazy(() =>
  import("./pages/register/RegisterPage").then((module) => ({
    default: module.RegisterPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import("./pages/resetPasswordPage/ResetPasswordPage").then((module) => ({
    default: module.ResetPasswordPage,
  })),
);
const CadastroViagem = lazy(() =>
  import("./pages/trip/CadastroViagem").then((module) => ({
    default: module.CadastroViagem,
  })),
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Suspense fallback={null}>
        <GuestOnlyRouters>
          <Login />
        </GuestOnlyRouters>
      </Suspense>
    ),
  },
  {
    path: "/register",
    element: (
      <Suspense fallback={null}>
        <GuestOnlyRouters>
          <RegisterPage />
        </GuestOnlyRouters>
      </Suspense>
    ),
  },
  {
    path: "/forgot-password",
    element: (
      <Suspense fallback={null}>
        <GuestOnlyRouters>
          <ForgotPassword />
        </GuestOnlyRouters>
      </Suspense>
    ),
  },

  {
    path: "/confirm-email",
    element: (
      <Suspense fallback={null}>
        {" "}
        <ConfirmEmail />
      </Suspense>
    ),
  },
  {
    path: "/reset-password",
    element: (
      <Suspense fallback={null}>
        <ResetPasswordPage />
      </Suspense>
    ),
  },
  {
    element: (
      <Suspense fallback={null}>
        <PrivateRouters>
          <SidebarLayout />
        </PrivateRouters>
      </Suspense>
    ),
    children: [
      { path: "/dashboard", element: <Dashboard /> },
      { path: "/checkout", element: <CheckoutPlanes /> },
      { path: "/operational", element: <OperationsStatementPage /> },
      { path: "/credits", element: <CreditsStatementPage /> },
      { path: "/credits/:type", element: <CreditsStatementPage /> },
      { path: "/details/:numSolicitacao", element: <DetalheSolicitacao /> },
      { path: "/add-passenger/:numSolicitacao", element: <MesaTrabalho /> },
      { path: "/details", element: <DetalheSolicitacao /> },
      { path: "/add-passenger", element: <MesaTrabalho /> },
      { path: "/new", element: <CadastroViagem /> },
      { path: "/profile", element: <ProfilePage /> },
      { path: "/simulate", element: <AppLogistica /> },
    ],
  },
  {
    path: "*",
    element: (
      <Suspense fallback={null}>
        <NotFound />
      </Suspense>
    ),
  },
]);
