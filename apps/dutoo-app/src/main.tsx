import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { RouterProvider } from "react-router-dom";
import { router } from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    {/** <HealthProvider> */}
    <Toaster
      position="bottom-center"
      reverseOrder={false}
      containerStyle={{
        zIndex: 99999, // Maior que os 10000 da sua modal
      }}
    />
    <RouterProvider router={router} />
    {/** </HealthProvider> */}
  </AuthProvider>,
);
