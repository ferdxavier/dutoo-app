import type { UserResponseToFrontend } from "@dutoo/core";
import type { RecordModel } from "pocketbase";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { isAuthenticated, pb, type UserSetupStatus } from "../lib/pocketbase";

interface AuthContextType {
  user: UserRecord | null;
  loading: boolean;
  setupStatus: UserSetupStatus;
  signOut: () => void;
  refreshUserData: () => Promise<void>;
}

export type UserRecord = UserResponseToFrontend & RecordModel;
const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserRecord | null>(() => {
    return pb.authStore.record
      ? { ...(pb.authStore.record as unknown as UserRecord) }
      : null;
  });

  const [loading, setLoading] = useState(true);

  const signOut = useCallback(() => {
    if (pb.authStore.token || pb.authStore.record) {
      pb.authStore.clear();
    }

    setUser(null);

    if (typeof window !== "undefined" && window.location.pathname !== "/") {
      window.location.href = "/";
    }
  }, []);

  // SINCRONIZAÇÃO COMPLETA (CRÉDITOS + REALTIME)
  const refreshUserData = useCallback(async () => {
    const currentId = pb.authStore.record?.id || user?.id;
    if (!isAuthenticated() || !currentId) return;

    try {
      // 1. Força a busca dos dados (Créditos 4 vs 5)
      const updatedRecord = await pb
        .collection("users")
        .getOne<UserRecord>(currentId, {
          requestKey: null,
          $autoCancel: false,
        });

      pb.authStore.save(pb.authStore.token, updatedRecord);
      setUser({ ...updatedRecord });

      // 2. Re-inicia o Realtime (Iniciativa do App na volta da hibernação)
      await pb
        .collection("users")
        .unsubscribe(currentId)
        .catch(() => {});
      await pb.collection("users").subscribe<UserRecord>(
        currentId,
        (e) => {
          if (e.action === "update") {
            const newRecord = { ...e.record } as UserRecord;
            setUser(newRecord);
            pb.authStore.save(pb.authStore.token, newRecord);
          }
        },
        { requestKey: null },
      );

      //console.log("Sincronização mobile ativa: ", updatedRecord.credits);
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) signOut();
    }
  }, [user?.id, signOut]);

  // Efeito principal de Re-engajamento
  useEffect(() => {
    const handleActivity = async () => {
      if (document.visibilityState === "visible") {
        // Delay para o rádio do celular acordar
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await refreshUserData();
      }
    };

    window.addEventListener("focus", handleActivity);
    document.addEventListener("visibilitychange", handleActivity);

    // Inicialização
    if (isAuthenticated()) {
      refreshUserData().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    return () => {
      window.removeEventListener("focus", handleActivity);
      document.removeEventListener("visibilitychange", handleActivity);
      pb.collection("users")
        .unsubscribe()
        .catch(() => {});
    };
  }, [refreshUserData]);

  // Monitor passivo do authStore
  useEffect(() => {
    const unsubscribeAuth = pb.authStore.onChange((_token, record) => {
      if (!record) {
        // Se o registro sumiu via interceptor ou outra aba, desloga aqui
        signOut();
      } else {
        setUser({ ...(record as unknown as UserRecord) });
      }
      setLoading(false);
    });
    return () => unsubscribeAuth();
  }, [signOut]);

  // Polling de redundância
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") refreshUserData();
    }, 45000);
    return () => clearInterval(interval);
  }, [refreshUserData]);

  const setupStatus = useMemo((): UserSetupStatus => {
    if (!user)
      return { isReady: false, missingPlacas: true, missingAnttPassword: true };
    const missingPlacas = !user.placas || user.placas.length === 0;
    const hasAnttPw =
      typeof user.anttpw === "string" && user.anttpw.startsWith("aes:");
    return {
      isReady: !missingPlacas && hasAnttPw && user.verified,
      missingPlacas,
      missingAnttPassword: !hasAnttPw,
    };
  }, [user]);

  return (
    <AuthContext.Provider
      value={{ user, loading, setupStatus, signOut, refreshUserData }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
