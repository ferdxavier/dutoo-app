import type { PlanoId } from "../constants/plans";

export interface PixPaymentResponse {
  mpId: number;
  qrCode: string;
  qrCodeBase64: string;
  copyPaste: string;
  status: string;
  transactionId: string;
  createdAt: string;
}

/**
 * A requisição agora é simplificada.
 * O userId e email são extraídos do Header x-user-id no Backend.
 */
export interface PixPaymentRequest {
  planId: PlanoId; // Agora aceita apenas os IDs literais dos planos
}
