import { fetchEventSource } from "@microsoft/fetch-event-source";
import { pb } from "../../../lib/pocketbase";

export const viajarStreamService = {
  conectarViagens: async <T>(
    endpoint: string,
    onData: (data: T, isDetails?: boolean) => void,
    onComplete: () => void,
    onError?: (err: {
      placa: string;
      error: string;
      status?: number;
      fatal?: boolean;
    }) => void,
    baseUrl?: string,
  ) => {
    const user = pb.authStore.record as any;
    const token = pb.authStore.token;
    const finalBaseUrl =
      baseUrl || import.meta.env.VITE_API_URL || "http://localhost:3010";

    if (!token || !user) {
      console.error("[Stream] Usuário não autenticado");
      onComplete();
      return;
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      "X-User-ID": user.id,
      Accept: "text/event-stream",
    };

    const controller = new AbortController();

    try {
      await fetchEventSource(`${finalBaseUrl.replace(/\/$/, "")}${endpoint}`, {
        method: "GET",
        headers: headers,
        signal: controller.signal,

        async onopen(response) {
          const contentType = response.headers.get("content-type");

          if (response.ok && contentType?.includes("text/event-stream")) {
            return;
          }

          if (response.status === 403 || response.status === 401) {
            pb.authStore.clear();
            if (typeof window !== "undefined")
              window.location.href = "/?reason=auth_failed";
            throw new Error("Sessão expirada");
          }

          // Tratamento de Erro de Regra de Negócio (Senha/Crédito)
          if (contentType?.includes("application/json")) {
            const data = await response.json();
            if (data.success === false) {
              if (onError) {
                onError({
                  placa: data.placa || "Sistema",
                  error: data.error || "Erro de requisito",
                  status: response.status,
                  fatal: data.fatal,
                });
              }
              // 🔥 Lançamos um erro com propriedade fatal para o onerror capturar
              const errorBlock = new Error("BLOQUEIO_MIDDLEWARE");
              (errorBlock as any).fatal = data.fatal;
              throw errorBlock;
            }
          }

          throw new Error(`Erro na conexão: ${response.status}`);
        },

        onmessage(msg) {
          if (msg.event === "error") {
            try {
              const errorPayload = JSON.parse(msg.data);
              if (onError) onError(errorPayload);
              if (errorPayload.fatal) {
                controller.abort();
                onComplete();
              }
            } catch (e) {
              console.error("[Stream] Erro ao processar payload", e);
            }
            return;
          }

          if (msg.event === "close") {
            controller.abort();
            onComplete();
            return;
          }

          if (msg.data) {
            try {
              const rawData = JSON.parse(msg.data);
              if (rawData.success === false) {
                if (onError) onError({ ...rawData, status: 200 });
                if (rawData.fatal) controller.abort();
                return;
              }
              const isDetails = msg.event === "update_details";
              if (Array.isArray(rawData)) {
                onData(rawData as T, isDetails);
              }
            } catch (e) {
              console.warn("[Stream] Erro parse JSON", e);
            }
          }
        },

        onclose() {
          onComplete();
        },

        onerror(err) {
          // 🔥 INTERRUPÇÃO DE RECONEXÃO:
          // Se for erro fatal ou bloqueio do middleware, não deixa a lib tentar de novo.
          if (
            err.message === "BLOQUEIO_MIDDLEWARE" ||
            err.fatal ||
            controller.signal.aborted
          ) {
            console.warn("[Stream] Interrupção definitiva solicitada.");
            throw err;
          }
          console.warn("[Stream] Erro de rede, tentando reconectar...", err);
        },
      });
    } catch (err: any) {
      if (controller.signal.aborted) return;
      console.error(
        "[Stream] Erro capturado no catch do Service:",
        err.message,
      );

      if (err.message !== "BLOQUEIO_MIDDLEWARE" && onError) {
        onError({
          placa: "Sistema",
          error: err.message || "Erro de conexão",
          status: 500,
        });
      }
      onComplete();
      // Repassa o erro para o handleConsultar parar o spinner
      throw err;
    }
  },
};
