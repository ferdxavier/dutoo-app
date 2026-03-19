import type { ServiceResponse } from "@dutoo/core";
import JSEncrypt from "jsencrypt";
import type { IService } from "../IService";

const GenericService: IService = {
  /**
   * Helper privado para centralizar o tratamento de requisições.
   */
  async _handleRequest<T>(request: Promise<any>): Promise<ServiceResponse<T>> {
    try {
      const response = await request;
      const data = response.data;

      if (data && typeof data === "object" && data.success === false) {
        return {
          success: false,
          data: null,
          error: data.error || "Erro processado pelo servidor",
          code: "BUSINESS_ERROR",
        };
      }

      if (!data || (Array.isArray(data) && data.length === 0)) {
        return {
          success: true,
          data: (Array.isArray(data) ? [] : null) as T,
          status: response.status || 204,
          message: "Nenhum registro encontrado.",
        };
      }

      return { success: true, data: data as T, status: response.status };
    } catch (error: any) {
      if (error.message === "USER_NOT_READY") {
        return {
          success: false,
          data: null,
          error: "Perfil Incompleto: Cadastre suas placas e senha da ANTT.",
          code: "SETUP_REQUIRED",
        };
      }

      const statusCode = error.response?.status;
      const serverMessage =
        error.response?.data?.detail ||
        error.response?.data?.error ||
        error.message;

      return {
        success: false,
        data: null,
        error: serverMessage || "Falha na comunicação com o servidor",
        code: statusCode || error.code || "NETWORK_ERROR",
      };
    }
  },

  /**
   * Helper privado para criptografia RSA centralizada.
   */
  _encryptRSA(value: string): string | false {
    if (!value || value.trim() === "") return false;
    try {
      const rsa = new JSEncrypt();
      const publicKey = import.meta.env.VITE_RSA_PUBLIC_KEY;
      if (!publicKey) return false;
      const formattedKey = publicKey.replace(/\\n/g, "\n").trim();
      rsa.setPublicKey(formattedKey);
      const encrypted = rsa.encrypt(value);
      return encrypted || false;
    } catch (error) {
      return false;
    }
  },
};

export default GenericService;
