# 🚀 Dutoo: Demo de Arquitetura (API & Frontend)

Sistema especializado na extração de registros de passageiros e automação de envio de dados para o portal governamental da **ANTT** (sistema legado).

> **Nota:** Este repositório é um recorte funcional de um ecossistema em produção. Por fazer parte de um monorepo privado, este código é destinado exclusivamente à **revisão técnica (code review)** e demonstração de padrões de projeto, não sendo voltado para execução local.

🌍 **Projeto em Produção:** [www.dutoo.com.br](https://www.dutoo.com.br)

---

## 🛠 Tech Stack

- **Linguagem:** TypeScript
- **Runtime:** Node.js
- **Frontend:** React (Vite)
- **Backend:** Express
- **Monorepo Management:** Turborepo
- **Scraping:** Cheerio (Server-side) & Axios
- **Banco de Dados & Auth:** Pocketbase
- **Pagamentos:** Integração com Mercado Pago (Pix e Webhooks)
- **Infraestrutura:** Docker, Docker Compose, Nginx e Cloudflare
- **Sincronização:** Exposição de Web Endpoints para integração de dados

---

## 🎯 Destaques para Recrutadores

* **Sanitização de Dados:** Implementação de regras complexas para normalização de caracteres e codificação **ISO-8859-1**, garantindo compatibilidade com sistemas legados.
* **Tipagem Estrita:** Uso rigoroso de *Interfaces* e *Types* para garantir a segurança e manutenibilidade do código em todo o fluxo de dados.
* **Eficiência em Scraping:** Domínio de estruturas HTML complexas para extração de dados sem a necessidade de instanciar browsers pesados.

---

## 🏗 Decisões de Engenharia

### Performance e Custo Computacional
A escolha do **Cheerio** em vez de ferramentas como Puppeteer ou Playwright foi estratégica. Como o portal alvo não exige renderização de JavaScript no lado do cliente, o uso de uma biblioteca baseada em parsing de HTML puro resultou em uma **redução de mais de 90% no tempo de processamento** e um consumo de memória drasticamente menor.

### Arquitetura Monorepo
A adoção de um **Monorepo (Turborepo)** foi determinante para a agilidade do projeto. Trabalhar com Node.js em ambas as pontas (API e Frontend) permitiu o compartilhamento nativo de contratos de interface e utilitários, eliminando a duplicidade de código e garantindo que mudanças na API sejam refletidas instantaneamente nos tipos do Frontend.

### Resolução de Problemas (UX em Sistemas Legados)
O portal governamental possui limitações severas, como a ausência de upload em lote (CSV) ou APIs públicas. O **Dutoo** resolve esse gargalo produtivo, automatizando processos que manualmente seriam extremamente lentos e suscetíveis a erros humanos.

---

## 📫 Contato

- **LinkedIn:** [Fernando Xavier](https://www.linkedin.com/in/fernando-xavier-13146b60/)
- **E-mail:** [ferdxavier@gmail.com](mailto:ferdxavier@gmail.com)