import type { UserResponseToFrontend } from "@dutoo/core";
import PocketBase from "pocketbase";

export interface UserSetupStatus {
  isReady: boolean;
  missingPlacas: boolean;
  missingAnttPassword: boolean;
}

// Instância única exportada
export const pb = new PocketBase(
  import.meta.env.VITE_POCKETBASE_URL || "http://localhost:8091",
);

// Interceptor global para gerenciar 401
pb.afterSend = function (response, data) {
  if (response.status === 401) {
    if (pb.authStore.token) {
      pb.authStore.clear();
    }
  }
  return data;
};

export const getCurrentUser = (): UserResponseToFrontend | null => {
  return pb.authStore.record as unknown as UserResponseToFrontend | null;
};

export const isAuthenticated = (): boolean => {
  return pb.authStore.isValid;
};

export const handleLogin = async (
  email: string,
  pass: string,
): Promise<UserResponseToFrontend> => {
  try {
    const authData = await pb
      .collection("users")
      .authWithPassword<UserResponseToFrontend>(email, pass);

    if (!authData.record.verified) {
      pb.authStore.clear();
      throw new Error("CONTA_NAO_VERIFICADA");
    }

    return authData.record;
  } catch (error: any) {
    if (error.message === "CONTA_NAO_VERIFICADA") {
      throw new Error(
        "Sua conta ainda não foi verificada. Verifique seu e-mail.",
      );
    }
    if (error.status === 0) {
      throw new Error("SERVIDOR_OFFLINE: Verifique sua conexão.");
    }
    if (error.status === 400) {
      throw new Error("CREDENCIAIS_INVALIDAS: E-mail ou senha incorretos.");
    }
    throw new Error(error.message);
  }
};

export const handleLogout = () => {
  pb.authStore.clear();
  if (typeof window !== "undefined" && window.location.pathname !== "/") {
    window.location.href = "/";
  }
};

export const refreshSessionIfNearExpiry = async () => {
  if (!pb.authStore.token || !pb.authStore.isValid) return;
  try {
    const token = pb.authStore.token;
    const payload = JSON.parse(atob(token.split(".")[1]));
    const expiryTimestamp = payload.exp * 1000;
    if (expiryTimestamp - Date.now() < 24 * 60 * 60 * 1000) {
      await pb.collection("users").authRefresh();
    }
  } catch (err) {
    console.warn("Refresh preventivo falhou.");
  }
};

export const forceRefreshSession = async () => {
  if (!pb.authStore.token) return { success: false };
  try {
    const authData = await pb.collection("users").authRefresh();
    pb.authStore.save(authData.token, authData.record);
    return { success: true, data: authData.record };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const confirmEmailVerification = async (token: string) => {
  if (!token) throw new Error("Token ausente.");
  await pb.collection("users").confirmVerification(token);
  return { success: true };
};

export const confirmPasswordReset = async (
  token: string,
  pass: string,
  passConfirm: string,
) => {
  await pb.collection("users").confirmPasswordReset(token, pass, passConfirm);
  return { success: true };
};

export const handleConfirmPasswordReset = async (
  token: string,
  pass: string,
  passConfirm: string,
) => {
  await pb.collection("users").confirmPasswordReset(token, pass, passConfirm);
  return { success: true };
};
