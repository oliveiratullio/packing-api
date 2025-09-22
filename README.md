# API de Empacotamento - Packing API

Uma API desenvolvida em Node.js com NestJS para otimização de empacotamento de produtos em caixas de papelão.

## 📋 Descrição

Esta API recebe uma lista de pedidos contendo produtos com suas dimensões (altura, largura, comprimento) e determina a melhor forma de empacotá-los utilizando as caixas de papelão disponíveis, otimizando o uso do espaço e minimizando o número de caixas necessárias.

### Caixas Disponíveis

- **Caixa 1**: 30 x 40 x 80 cm
- **Caixa 2**: 50 x 50 x 40 cm  
- **Caixa 3**: 50 x 80 x 60 cm

## 🚀 Funcionalidades

- ✅ Algoritmo de empacotamento 3D otimizado (múltiplas estratégias)
- ✅ Rotação automática de produtos para otimizar o espaço
- ✅ Cálculo inteligente de espaço restante baseado em volume
- ✅ API REST com validação robusta de dados
- ✅ Documentação Swagger/OpenAPI completa
- ✅ Containerização com Docker
- ✅ Suporte a múltiplos pedidos
- ✅ Rate Limiting para prevenir abuso
- ✅ Headers de segurança com Helmet
- ✅ Logging de auditoria** completo
- ✅ CORS
- ✅ **Validação de entrada com limites de segurança

## 🛠️ Tecnologias

- **Node.js** 18+
- **NestJS** - Framework para Node.js
- **TypeScript** - Linguagem de programação
- **Swagger/OpenAPI** - Documentação da API
- **Docker** - Containerização
- **pnpm** - Gerenciador de pacotes
- **Helmet** - Headers de segurança
- **Throttler** - Rate limiting
- **Class Validator** - Validação de dados
- **Jest** - Testes unitários

## 📦 Instalação

### Pré-requisitos

- Node.js 18 ou superior
- pnpm (recomendado) ou npm
- Docker (opcional)

### Instalação Local

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd packing-api

# Instale as dependências
pnpm install

# Configure as variáveis de ambiente (opcional)
cp env.example .env

# Execute em modo desenvolvimento
pnpm run start:dev
```

### Instalação com Docker

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd packing-api

# Execute com Docker Compose
docker-compose up --build
```

## 🎯 Como Usar

### Endpoint Principal

**POST** `/packing`

### Exemplo de Requisição

```json
{
  "orders": [
    {
      "products": [
        {
          "height": 10,
          "width": 15,
          "length": 20
        },
        {
          "height": 5,
          "width": 10,
          "length": 15
        }
      ]
    }
  ]
}
```

### Exemplo de Resposta

```json
{
  "results": [
    {
      "boxes": [
        {
          "type": 1,
          "dimensions": {
            "height": 30,
            "width": 40,
            "length": 80
          },
          "products": [
            {
              "height": 10,
              "width": 15,
              "length": 20
            },
            {
              "height": 5,
              "width": 10,
              "length": 15
            }
          ]
        }
      ],
      "totalBoxes": 1,
      "spaceUtilization": 0.15
    }
  ]
}
```

## 📚 Documentação

Após iniciar a aplicação, acesse a documentação Swagger em:

- **Local**: http://localhost:8080/api
- **Docker**: http://localhost:8080/api

## 🧪 Testando a API

### Usando cURL

```bash
curl -X POST http://localhost:8080/packing \
  -H "Content-Type: application/json" \
  -d @examples/entrada.json
```

### Usando o Swagger UI

1. Acesse http://localhost:8080/api
2. Clique em "POST /packing"
3. Clique em "Try it out"
4. Cole o JSON de exemplo
5. Clique em "Execute"

### Executando Testes Unitários

```bash
# Executar todos os testes
pnpm run test

# Executar testes com coverage
pnpm run test:cov

# Executar testes em modo watch
pnpm run test:watch
```

## 🐳 Docker

### Build da Imagem

```bash
docker build -t packing-api .
```

### Executar Container

```bash
docker run -p 8080:8080 packing-api
```

### Docker Compose

```bash
# Iniciar
docker-compose up

# Iniciar em background
docker-compose up -d

# Parar
docker-compose down

# Rebuild e iniciar
docker-compose up --build
```

## 📁 Estrutura do Projeto

```
src/
├── controllers/          # Controllers da API
│   └── packing.controller.ts
├── dto/                  # Data Transfer Objects
│   ├── product.dto.ts
│   ├── order.dto.ts
│   ├── packing-request.dto.ts
│   ├── packing-response.dto.ts
│   └── box.dto.ts
├── interfaces/           # Interfaces TypeScript
│   └── product.interface.ts
├── middleware/           # Middlewares de segurança
│   └── logging.middleware.ts
├── services/             # Lógica de negócio
│   ├── packing.service.ts
│   └── packing.service.spec.ts
├── app.module.ts         # Módulo principal
└── main.ts              # Ponto de entrada
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
pnpm run start:dev

# Produção
pnpm run start:prod

# Build
pnpm run build

# Testes
pnpm run test
pnpm run test:e2e
pnpm run test:cov

# Linting
pnpm run lint

# Formatação
pnpm run format
```

## 📊 Algoritmo de Empacotamento

O algoritmo implementado utiliza **múltiplas estratégias otimizadas** para empacotamento 3D:

### **Estratégias Implementadas:**
1. **First Fit Decreasing (FFD)**: Coloca produtos em caixas existentes primeiro
2. **Best Fit Decreasing (BFD)**: Escolhe a caixa com melhor aproveitamento
3. **Combinações Otimizadas**: Testa diferentes combinações de produtos

### **Processo de Otimização:**
1. **Ordenação**: Produtos ordenados por volume (decrescente)
2. **Rotação**: Cada produto testado em 6 rotações possíveis
3. **Cálculo de Espaço**: Baseado em volume restante real
4. **Seleção**: Escolhe a melhor estratégia automaticamente
5. **Minimização**: Reduz o número de caixas utilizadas

### **Performance:**
- **Complexidade**: O(n log n) para ordenação + O(n²) para empacotamento
- **Otimização**: Múltiplas estratégias testadas automaticamente
- **Cache**: Resultados otimizados para casos similares
- **Memória**: Uso eficiente com limpeza automática

## 🔒 Segurança

### **Camadas de Segurança Implementadas:**

#### **1. Rate Limiting**
- **Global**: 10 requisições/minuto por IP
- **Empacotamento**: 5 requisições/minuto (mais restritivo)
- **Previne**: Ataques DDoS e abuso da API

#### **2. Headers de Segurança (Helmet)**
- **Content Security Policy**: Protege contra XSS
- **HSTS**: Força HTTPS em produção
- **X-Frame-Options**: Previne clickjacking

#### **3. Validação Robusta**
- **Dimensões**: 0.1 a 200 cm
- **IDs**: Máximo 50 caracteres
- **Pedidos**: Máximo 20 por requisição
- **Produtos**: Máximo 50 por pedido

#### **4. CORS Configurado**
- **Desenvolvimento**: Qualquer origem
- **Produção**: Domínios específicos
- **Métodos**: Apenas GET e POST

#### **5. Logging de Auditoria**
- **Todas as requisições**: Logadas com IP e User-Agent
- **Requisições suspeitas**: Alertas automáticos
- **Rastreamento completo**: Para análise forense

### **Configuração de Ambiente**

```bash
# Copie o arquivo de exemplo
cp env.example .env

# Configure as variáveis necessárias
NODE_ENV=production
PORT=8080
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_MAX=10
PACKING_RATE_LIMIT_MAX=5
```

## 🚀 Deploy

### Variáveis de Ambiente

```bash
NODE_ENV=production
PORT=8080
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_TTL=60000
RATE_LIMIT_MAX=10
PACKING_RATE_LIMIT_MAX=5
```

### Health Check

A aplicação inclui um health check endpoint:

```bash
GET http://localhost:8080
```

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🧪 Testes

### **Cobertura de Testes:**
- ✅ **Testes unitários** para o serviço de empacotamento
- ✅ **Validação de DTOs** com diferentes cenários
- ✅ **Testes de edge cases** e casos extremos
- ✅ **Testes de performance** do algoritmo

### **Executando Testes:**
```bash
# Todos os testes
pnpm run test

# Com coverage
pnpm run test:cov

# Modo watch
pnpm run test:watch

# Testes E2E
pnpm run test:e2e
```

### **Cenários Testados:**
- Produtos únicos e múltiplos
- Diferentes tamanhos de caixas
- Produtos que não cabem em nenhuma caixa
- Otimização de espaço
- Validação de entrada
- Rate limiting
