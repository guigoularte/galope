# RunPro — Consultoria de Corridas

Aplicativo web para gestão de alunos em uma consultoria de corridas. Protótipo funcional, sem necessidade de servidor ou banco de dados — roda diretamente no navegador.

## Funcionalidades

- **Dashboard** — visão geral com estatísticas e destaques
- **Rankings** — classificação de alunos por tempo, distância ou nome, com categorias (Iniciante → Elite)
- **Videoaulas** — biblioteca de vídeos do YouTube organizados por categoria (Técnica, Treino, Nutrição, Recuperação)
- **Monitoramento de Treinos** — registro e histórico de treinos, com gráfico de km mensais e cálculo automático de pace

## Tecnologias

- HTML5, CSS3 e JavaScript puro (sem frameworks)
- `localStorage` para persistência de dados no navegador
- Canvas API para o gráfico de evolução

## Como rodar

1. Clone ou baixe este repositório
2. Abra `index.html` diretamente no navegador

```bash
git clone https://github.com/SEU_USUARIO/run-pro-app.git
cd run-pro-app
open index.html  # macOS
# ou clique duplo no arquivo no Windows/Linux
```

Não é necessário `npm install`, `yarn` ou servidor web.

## Deploy gratuito (GitHub Pages)

1. Suba os arquivos para um repositório no GitHub
2. Vá em **Settings → Pages**
3. Em *Source*, selecione a branch `main` e pasta `/root`
4. Clique em **Save** — o link ficará disponível em `https://SEU_USUARIO.github.io/run-pro-app`

## Estrutura de arquivos

```
run-pro-app/
├── index.html   # Estrutura da página
├── style.css    # Estilos
├── app.js       # Lógica e dados
└── README.md
```

## Observações

- Os dados são salvos apenas no navegador (localStorage). Cada dispositivo terá seus próprios dados.
- Para uma versão com banco de dados compartilhado, seria necessário um backend (ex: Firebase, Supabase).
- Na primeira abertura, dados de demonstração são carregados automaticamente.
