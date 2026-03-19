import GeneralService from "./apiREST/generalService";
import GeneralServiceMocks from "./apiREST/generalServiceMocks";
import type { IGeneralService } from "./IGeneralService";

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
const GeneralServiceManager: IGeneralService = USE_API
  ? GeneralService
  : GeneralServiceMocks;

export default GeneralServiceManager;
