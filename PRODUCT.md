# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Visitantes institucionais (superfície `/sobre` e `/institucional`):** parceiros, patrocinadores, imprensa, gestores culturais e dirigentes de outras filarmônicas que avaliam a trajetória histórica da Sociedade Filarmônica 25 de Março (fundada em 1868 em Feira de Santana, Bahia) e a engenharia do seu Acervo Digital.
- **Músicos da filarmônica:** instrumentistas de madeiras, metais e percussão que consultam, ouvem, baixam, imprimem e compartilham partes individuais do seu instrumento pelo celular ou computador, acompanham repertórios ativos, ensaios gravados e assiduidade.
- **Maestro e administradores:** equipe que digitaliza e organiza centenas de obras com upload inteligente de pastas, importação em lote, associação automática de áudios, gestão de repertórios ativos, controle de presença em ensaios e painel de analytics.

## Product Purpose

O Acervo Digital da Sociedade Filarmônica 25 de Março preserva e distribui o patrimônio musical de uma filarmônica fundada em 1868 em Feira de Santana (BA). O sistema elimina pastas dispersas e cadastro manual de PDFs: administradores arrastam pastas completas de obras ou lotes inteiros e o analisador reconhece título, gênero, compositor e cada instrumento automaticamente, enquanto cada músico acessa no celular ou no desktop a parte exata do próprio instrumento, áudios de estudo, repertórios de apresentação e gravações dos ensaios.

Na superfície institucional (`/sobre` / `/institucional`), o sucesso significa fazer um visitante externo compreender em segundos a união entre tradição centenária (158 anos) e engenharia moderna, provar os fluxos reais do sistema com ativos e dados reais da produção, e encaminhar interessados para contato institucional ou membros para o login do acervo (`/login`).

## Positioning

Diferente de repositórios genéricos de arquivos em nuvem, o Acervo Digital entende a gramática real de uma banda filarmônica brasileira: normaliza grafias históricas e numeração variada de partes musicais (`01 - Clarinete Bb 1.pdf`, `15 III Trompete Bb.pdf`, `I e II Clarinetes in Bb.pdf`), separa rigorosamente tonalidades sem substituições silenciosas (como Bombardino C e Bombardino Bb), confere a integridade real dos PDFs no R2 antes de montar pacotes de repertório, associa áudios de referência por título/compositor e gera cartões Open Graph dinâmicos por obra.

## Operating Context

- Aplicação web em produção em `https://acervo.filarmonica25demarco.com`, servida via Cloudflare Pages + Pages Functions, API modular em Cloudflare Workers (`https://acervo-filarmonica-api.acssjr.workers.dev`), metadados em Cloudflare D1 e PDFs/áudios/imagens em Cloudflare R2.
- O app operacional exige login por usuário + PIN (JWT HS256, PBKDF2 100k iterações, rate limiting por IP e conta).
- A superfície institucional vive como rota pública dentro do mesmo frontend React (`/sobre`, com alias `/institucional`), mantendo `/login` e todas as rotas autenticadas intactas.
- Os músicos utilizam majoritariamente celular (iPhone/Android) durante ensaios e estudos em casa, além de desktop na administração e regência.

## Capabilities and Constraints

- **Para músicos:** busca tolerante a grafias antigas, biblioteca por 13 gêneros musicais e compositores históricos, visualização/impressão/download por instrumento cadastrado ou outros instrumentos, player de áudio integrado por partitura com velocidade e preview, até dois repertórios ativos com download em lote verificado, histórico de ensaios com gravações em vídeo e estatísticas/conquistas de presença, compartilhamento por link com Open Graph dinâmico ou cartão visual para WhatsApp, suporte a tema claro/escuro e PWA instalável.
- **Para maestro e administração:** upload de pasta completa (uma obra inteira de uma vez) e importação em lote de várias obras, upload de áudios em lote com associação por título/compositor, acesso à grade e todas as partes, conferência real de PDFs no R2, controle de presença e gravações de ensaios, avisos agendados e painel de analytics/auditoria.
- **Restrições duráveis:**
  - Projeto institucional próprio da Sociedade Filarmônica 25 de Março (não apresentar como SaaS vendável ou template comercial genérico).
  - Não inventar métricas, prêmios, depoimentos fictícios, preços ou alegações não verificáveis; números exibidos devem vir das rotas públicas reais da API (`/api/estatisticas`, `/api/categorias`, `/api/instrumentos`) ou de fatos documentados no repositório (fundação em 1868, 158 anos, versão 3.2.0, 27+ instrumentos, 13 categorias).
  - Manter `/login` e todo o fluxo autenticado inalterados.

## Brand Commitments

- **Instituição:** Sociedade Filarmônica 25 de Março — Fundada em 1868, Feira de Santana, Bahia (158 anos de história).
- **Autoria do sistema:** Desenvolvido por Antônio Júnior para a Sociedade Filarmônica 25 de Março.
- **Ativos de produção obrigatórios:**
  - Brasão oficial: `frontend/public/assets/images/ui/brasao-transparente.webp` e `frontend/public/assets/images/ui/brasao-256x256.png`.
  - Fotografia real da banda em desfile: `frontend/public/assets/images/banda/foto-banda-sao-goncalo.webp` + fotos reais de fundo servidas por `GET /api/assets/list/backgrounds`.
  - Selo comemorativo: `frontend/public/assets/images/ui/158anos.jpg` (`#158AnosDa25`).
  - Retratos históricos de compositores do acervo: `estevam-moura.webp`, `tertuliano-santos.webp`, `amando-nobre.webp`, `heraclio-guerreiro.webp` em `frontend/public/assets/images/compositores/`.
- **Diretriz explícita do usuário para esta superfície:** aparência institucional e tecnológica, incorporando os ativos reais de produção e imagens/mockups realistas (incluindo iPhone e produto em uso) baseados no próprio acervo.

## Evidence on Hand

- Endpoints públicos reais em produção (acessíveis sem autenticação):
  - `GET /api/estatisticas` (totais reais do acervo: partituras, downloads, categorias, usuários)
  - `GET /api/categorias` (gêneros reais do acervo)
  - `GET /api/instrumentos` (instrumentos catalogados por família: Madeiras, Metais, Percussão, Outros)
  - `GET /api/assets/list/backgrounds` (fotografias reais da filarmônica armazenadas no R2)
- Imagens locais em `frontend/public/assets/images/` (brasão, banda em desfile, `#158AnosDa25`, 4 compositores históricos, cartão social OG).
- Código-fonte real do produto (v3.2.0) e telas vivas em `http://localhost:5173/` conectado à API de produção.
- **Ausências que não devem ser fabricadas:** não existem depoimentos formais publicados de terceiros nem métricas financeiras/patrocínios fechados; não fabricar citações ou logos de patrocinadores fictícios.

## Product Principles

1. **Patrimônio vivo, não museu empoeirado:** os 158 anos de tradição baiana convivem com engenharia de ponta em edge computing e interface móvel fluida.
2. **Prova concreta antes de adjetivos:** mostrar o produto real (mockups fiéis de iPhone/desktop, fluxo real de pastas → partes, números ao vivo da API) em vez de promessas genéricas.
3. **Respeito rigoroso à música de banda:** terminologia autêntica (dobrados, marchas, grade, naipes, Bombardino C/Bb, ensaios, repertórios) sem simplificações artificiais.
4. **Identidade institucional intacta:** o brasão, o vinho institucional, o ouro de metais e as fotografias reais da banda ancoram cada peça visual.

## Accessibility & Inclusion

- Contraste mínimo WCAG AA (≥4.5:1 corpo, ≥3:1 texto grande), navegação completa por teclado com `focus-visible`, respeito a `prefers-reduced-motion`, semântica HTML de landmarks e responsividade plena de 375px a 1600px+.
