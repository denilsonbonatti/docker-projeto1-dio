# 🐳 Docker + Apache — Projeto DIO

Aplicação web completa (HTML, CSS e JavaScript) servida por um container **Apache (httpd)** definido com **Docker Compose**.

## 📁 Estrutura

```
.
├── compose.yml          # Definição do serviço Apache
└── website/             # Arquivos servidos pelo Apache
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

## ⚙️ O arquivo YML

```yaml
services:
  apache:
    image: httpd:2.4
    container_name: my-apache-app
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./website:/usr/local/apache2/htdocs:ro
```

- **image**: imagem oficial do Apache HTTP Server.
- **ports**: publica a porta 80 do container na porta 80 da máquina.
- **volumes**: monta a pasta `./website` no diretório de onde o Apache serve os arquivos (`htdocs`), em modo somente leitura.

## 🚀 Como executar

Pré-requisito: Docker com o plugin Compose instalado.

```bash
docker compose up -d
```

Acesse **http://localhost** no navegador.

Para parar e remover o container:

```bash
docker compose down
```

> Se a porta 80 já estiver em uso, troque o mapeamento no `compose.yml` para, por exemplo, `"8080:80"` e acesse http://localhost:8080.

## ✨ Funcionalidades da aplicação

- Layout responsivo com menu para celular
- Tema claro/escuro, salvo no navegador
- Relógio, tempo na página e identificação do servidor (lida do cabeçalho `Server` da resposta)
- Gerenciador de tarefas com filtros, barra de progresso e persistência em `localStorage`
- Botões para copiar os comandos do Docker Compose

## 🛠️ Tecnologias

Docker · Docker Compose · Apache httpd · HTML5 · CSS3 · JavaScript
