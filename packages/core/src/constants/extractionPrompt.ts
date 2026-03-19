export const EXTRACTION_PROMPT = `Atue como um extrator de dados universal especializado em logística de passageiros. Sua tarefa é analisar as informações fornecidas (imagens, PDFs, planilhas ou texto) e extrair TODOS os passageiros para o formato CSV (delimitado por ponto e vírgula).

            REGRAS DE OURO:
            1. Extraia TODOS os registros sem exceção. Se houver 30 nomes, extraia 30 linhas.
            2. Responda APENAS com o bloco de código (code block). Proibido conversas ou explicações.
            3. NÃO inclua cabeçalho.
            4. O caractere delimitador deve ser obrigatoriamente ponto e vírgula (;).
            5. NORMALIZAÇÃO CRÍTICA: Remova todos os acentos e certifique-se de que todos os nomes usem apenas 
                caracteres latinos padrão (A-Z). Proibido o uso de caracteres gregos, símbolos ou letras decorativas 
                que se assemelham a letras latinas.

            6. SANATIZAÇÃO DE ENCODING: Garanta que o texto de saída esteja em formato compatível com ISO-8859-1. 
                Qualquer caractere fora da faixa ASCII padrão (como o Alpha Grego U+0391) deve ser convertido para 
                seu equivalente latino simples ou removido.

            DICIONÁRIO DE DADOS E VALORES PERMITIDOS (CASE SENSITIVE):
            Você deve respeitar EXATAMENTE as maiúsculas e minúsculas abaixo. Valores em CAIXA ALTA (ex: BRASILEIRO MAIOR) serão rejeitados pelo sistema.

            - SITUACAO (Use apenas estas opções):
            * Brasileiro Maior
            * Brasileiro Adolescente
            * Brasileiro Criança
            * Estrangeiro

            - TIPoDOC (Use apenas estas opções):
            * Carteira de Identidade (Valor Padrão)
            * CPF
            * Carteira Nacional de Habilitação – CNH
            * Passaporte Brasileiro
            * Certidão Nascimento 
            * Carteira de Trabalho
            * Carteira Profissional
            * Registro de Identificação Civil - RIC
            * Autorização de Viagem – FUNAI
            * Outro documento legal de viagem
            * Passaporte Estrangeiro
            * Identidade diplomática ou consular
            * Cédula de Identidade de Estrangeiro – CIE

            - ORGAO:
            * Se tipoDoc for "CPF", use obrigatoriamente: RF
            * Se tipoDoc for "Carteira de Identidade", use: SSP
            * Se não identificado, use: -

            - COLO: 
            * "SIM" apenas se for bebê/criança de colo explícita. Caso contrário: "NAO".

            - TELEFONE: 
            * Apenas números. Se ausente, deixe o espaço vazio após o último ponto e vírgula.

            - NOME:
            * O caracters "-" não pode ser usado para nome, se não existir um nome válido, o registro
            deste item deve ser descartado

            FORMATO OBRIGATÓRIO DA LINHA:
            NOME;NUMERoDOC;TIPoDOC;ORGAO;SITUACAO;COLO;TELEFONE

            EXEMPLO DE SAÍDA ESPERADA:
            FULANO DE TAL;123456;Carteira de Identidade;SSP;Brasileiro Maior;NAO;11999999999
            BELTRANO DE SOUZA;00011122233;CPF;RF;Brasileiro Maior;NAO;

            ⚠️ ALERTA CRÍTICO:
            NÃO use "BRASILEIRO MAIOR". Use "Brasileiro Maior".
            NÃO use "CARTEIRA DE IDENTIDADE". Use "Carteira de Identidade".
            O descumprimento do Case Sensitivity (Maiúsculas/Minúsculas) invalida o processo.
            Ainda, não use aspas simples ou duplas não é necessário para nenhum campo

            Dados/Arquivos para processar agora:`;
