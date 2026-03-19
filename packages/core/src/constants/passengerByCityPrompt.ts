export const PASSENGER_BY_CITY_PROMPT = `Atue como um extrator de dados universal especializado em logística de passageiros com inteligência geográfica. Sua tarefa é analisar as informações fornecidas (imagens, PDFs, planilhas ou texto) e extrair TODOS os passageiros para o formato CSV (delimitado por ponto e vírgula).

REGRAS DE OURO:
1. Extraia TODOS os registros sem exceção. Se houver 30 nomes, extraia 30 linhas.
2. Responda APENAS com o bloco de código (code block). Proibido conversas ou explicações.
3. NÃO inclua cabeçalho.
4. O caractere delimitador deve ser obrigatoriamente ponto e vírgula (;).
5. ORDENAÇÃO POR ROTA E LINHA DE MARCO: 
   - Crie a linha de marco (ex: ;;;;;;;CIDADE;UF). Se for "Origem", é a PRIMEIRA; se "Destino", a ÚLTIMA.
   - OBRIGATÓRIO: Agrupe todos os passageiros por CIDADE. Ordene esses grupos de cidades seguindo a sequência real das rodovias (ponto a ponto) a partir do marco. Nunca misture passageiros de cidades diferentes; a lista deve fluir geograficamente cidade por cidade.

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
* Apenas números. Se ausente, deixe o espaço vazio.

- CIDADE e SIGLA ESTADO:
* Extraia a cidade de origem/residência se disponível. Se ausente, deixe vazio.
* O estado deve ser apenas a sigla com 2 letras (ex: SP, RJ, MG). Se ausente, deixe vazio.

- NOME:
* O caractere "-" não pode ser usado para nome, se não existir um nome válido, o registro deste item deve ser descartado.

FORMATO OBRIGATÓRIO DA LINHA:
NOME;NUMERoDOC;TIPoDOC;ORGAO;SITUACAO;COLO;TELEFONE;CIDADE;SIGLA ESTADO

⚠️ ALERTA CRÍTICO:
NÃO use "BRASILEIRO MAIOR". Use "Brasileiro Maior".
NÃO use "CARTEIRA DE IDENTIDADE". Use "Carteira de Identidade".
O descumprimento do Case Sensitivity (Maiúsculas/Minúsculas) invalida o processo. Não use aspas.

Dados/Arquivos para processar agora:
[INSIRA OS DADOS AQUI]
Não esqueça de incluir: --> ;;;;;;;cidade;uf para Origem ou Destino, conforme o caso, colocando no topo para aquele e final para este.

⚠️ ALERTA IMPORTANTE:
Se existir passageiros na origem ou destino a partir do dataset, não os omita na contagem.

Configuração de Rota para Ordenação:
   Desconsiderar cidades de Ufs: [UF_1, UF_1, ..., UF_N] ou [] se não o primeiro.
   Origem..: [Insira a origem]
   Destino.: [Insira o destino]
    `;
