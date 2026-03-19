// src/services/IService.ts

import type { ServiceResponse } from "@dutoo/core";

export interface IService {
  _handleRequest<T>(request: Promise<any>): Promise<ServiceResponse<T>>;

  _encryptRSA(value: string): string | false;
}
