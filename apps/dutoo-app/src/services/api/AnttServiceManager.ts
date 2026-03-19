import AnttService from "./apiREST/anttService";
import AnttServiceMocks from "./apiREST/anttServiceMocks";
import type { IAnttService } from "./IAnttService";

/**
/**
 * CONFIGURAÇÃO ESTÁTICA
 * true  -> Usa MOCKS
 * false -> Usa a API REST (Servidor Express)
 */

const USE_API = true;

/**
 * O Gestor seleciona qual implementação utilizar.
 * Como ambos seguem a interface IAnttService, o restante do app
 * não precisa saber quem está processando os dados.
 */

const AnttServiceManager: IAnttService = USE_API
  ? AnttService
  : AnttServiceMocks;

export default AnttServiceManager;
