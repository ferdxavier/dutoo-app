export type ServiceResponse<T> =
  | { success: true; data: T; status: number; message?: string }
  | { success: false; error: string; code: string | number; data: null };

export interface HealthCheckResponse {
  success: boolean;
  status: "online" | "offline";
  diagnostic: string;
  code: number | string;
}
