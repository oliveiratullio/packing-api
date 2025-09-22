const fs = require('fs');
const path = require('path');

// Lista de produtos com dimensões variadas
const produtos = [
    // Eletrônicos grandes
    { nome: "Monitor 24\"", dimensoes: { altura: 35, largura: 55, comprimento: 5 } },
    { nome: "Monitor 27\"", dimensoes: { altura: 40, largura: 60, comprimento: 6 } },
    { nome: "Monitor 32\"", dimensoes: { altura: 45, largura: 70, comprimento: 8 } },
    { nome: "TV 43\"", dimensoes: { altura: 60, largura: 100, comprimento: 10 } },
    { nome: "TV 55\"", dimensoes: { altura: 75, largura: 125, comprimento: 12 } },
    { nome: "Notebook 15\"", dimensoes: { altura: 2, largura: 35, comprimento: 25 } },
    { nome: "Notebook 17\"", dimensoes: { altura: 3, largura: 40, comprimento: 30 } },
    { nome: "Tablet 10\"", dimensoes: { altura: 1, largura: 25, comprimento: 17 } },
    { nome: "Tablet 12\"", dimensoes: { altura: 1, largura: 30, comprimento: 20 } },

    // Consoles e jogos
    { nome: "PS5", dimensoes: { altura: 40, largura: 10, comprimento: 25 } },
    { nome: "Xbox Series X", dimensoes: { altura: 30, largura: 15, comprimento: 15 } },
    { nome: "Nintendo Switch", dimensoes: { altura: 2, largura: 25, comprimento: 10 } },
    { nome: "Volante Gamer", dimensoes: { altura: 40, largura: 30, comprimento: 30 } },
    { nome: "Joystick Arcade", dimensoes: { altura: 15, largura: 20, comprimento: 10 } },
    { nome: "Controle PS5", dimensoes: { altura: 6, largura: 15, comprimento: 10 } },
    { nome: "Controle Xbox", dimensoes: { altura: 6, largura: 15, comprimento: 10 } },

    // Periféricos
    { nome: "Teclado Mecânico", dimensoes: { altura: 4, largura: 45, comprimento: 15 } },
    { nome: "Teclado Compacto", dimensoes: { altura: 3, largura: 35, comprimento: 12 } },
    { nome: "Mouse Gamer", dimensoes: { altura: 5, largura: 8, comprimento: 12 } },
    { nome: "Mouse Óptico", dimensoes: { altura: 4, largura: 6, comprimento: 10 } },
    { nome: "Mouse Pad Grande", dimensoes: { altura: 0.5, largura: 40, comprimento: 30 } },
    { nome: "Mouse Pad Pequeno", dimensoes: { altura: 0.3, largura: 25, comprimento: 20 } },
    { nome: "Webcam HD", dimensoes: { altura: 7, largura: 10, comprimento: 5 } },
    { nome: "Webcam 4K", dimensoes: { altura: 8, largura: 12, comprimento: 6 } },
    { nome: "Microfone USB", dimensoes: { altura: 25, largura: 10, comprimento: 10 } },
    { nome: "Microfone Condensador", dimensoes: { altura: 30, largura: 12, comprimento: 12 } },
    { nome: "Headset Gamer", dimensoes: { altura: 25, largura: 15, comprimento: 20 } },
    { nome: "Headset Bluetooth", dimensoes: { altura: 20, largura: 18, comprimento: 22 } },
    { nome: "Fone Intra-auricular", dimensoes: { altura: 2, largura: 3, comprimento: 5 } },

    // Cabos e acessórios
    { nome: "Cabo HDMI 2m", dimensoes: { altura: 1, largura: 1, comprimento: 200 } },
    { nome: "Cabo HDMI 5m", dimensoes: { altura: 1, largura: 1, comprimento: 500 } },
    { nome: "Cabo USB-C 1m", dimensoes: { altura: 1, largura: 1, comprimento: 100 } },
    { nome: "Cabo USB-C 2m", dimensoes: { altura: 1, largura: 1, comprimento: 200 } },
    { nome: "Cabo Ethernet 3m", dimensoes: { altura: 1, largura: 1, comprimento: 300 } },
    { nome: "Cabo Ethernet 10m", dimensoes: { altura: 1, largura: 1, comprimento: 1000 } },
    { nome: "Cabo de Força 1.5m", dimensoes: { altura: 1, largura: 1, comprimento: 150 } },
    { nome: "Cabo de Força 3m", dimensoes: { altura: 1, largura: 1, comprimento: 300 } },
    { nome: "Carregador USB", dimensoes: { altura: 3, largura: 8, comprimento: 8 } },
    { nome: "Carregador Portátil", dimensoes: { altura: 3, largura: 8, comprimento: 15 } },
    { nome: "Hub USB 4 portas", dimensoes: { altura: 2, largura: 8, comprimento: 12 } },
    { nome: "Hub USB 7 portas", dimensoes: { altura: 2, largura: 12, comprimento: 15 } },
    { nome: "Adaptador HDMI-VGA", dimensoes: { altura: 2, largura: 5, comprimento: 3 } },
    { nome: "Adaptador USB-C-HDMI", dimensoes: { altura: 2, largura: 4, comprimento: 2 } },

    // Acessórios diversos
    { nome: "Suporte Notebook", dimensoes: { altura: 5, largura: 30, comprimento: 25 } },
    { nome: "Suporte Monitor", dimensoes: { altura: 3, largura: 25, comprimento: 20 } },
    { nome: "Cooler Notebook", dimensoes: { altura: 2, largura: 25, comprimento: 20 } },
    { nome: "Filtro de Linha 6 tomadas", dimensoes: { altura: 3, largura: 15, comprimento: 8 } },
    { nome: "Filtro de Linha 8 tomadas", dimensoes: { altura: 3, largura: 20, comprimento: 10 } },
    { nome: "Pendrive 32GB", dimensoes: { altura: 1, largura: 2, comprimento: 5 } },
    { nome: "Pendrive 64GB", dimensoes: { altura: 1, largura: 2, comprimento: 5 } },
    { nome: "HD Externo 1TB", dimensoes: { altura: 2, largura: 8, comprimento: 12 } },
    { nome: "HD Externo 2TB", dimensoes: { altura: 2, largura: 10, comprimento: 15 } },
    { nome: "SSD Externo 500GB", dimensoes: { altura: 1, largura: 6, comprimento: 8 } },
    { nome: "SSD Externo 1TB", dimensoes: { altura: 1, largura: 8, comprimento: 10 } },

    // Produtos pequenos
    { nome: "Jogo de Cabos", dimensoes: { altura: 5, largura: 15, comprimento: 10 } },
    { nome: "Organizador de Cabos", dimensoes: { altura: 3, largura: 10, comprimento: 8 } },
    { nome: "Limpa Tela", dimensoes: { altura: 1, largura: 5, comprimento: 8 } },
    { nome: "Pasta Térmica", dimensoes: { altura: 1, largura: 2, comprimento: 3 } },
    { nome: "Parafusos M3", dimensoes: { altura: 0.5, largura: 0.5, comprimento: 1 } },
    { nome: "Arruelas", dimensoes: { altura: 0.2, largura: 0.5, comprimento: 0.5 } },
    { nome: "Porcas", dimensoes: { altura: 0.3, largura: 0.5, comprimento: 0.5 } },
    { nome: "Fita Isolante", dimensoes: { altura: 1, largura: 1, comprimento: 20 } },
    { nome: "Cabo Ties", dimensoes: { altura: 0.5, largura: 0.5, comprimento: 10 } },
    { nome: "Velcro", dimensoes: { altura: 0.5, largura: 1, comprimento: 15 } }
];

// Função para gerar um produto aleatório
function gerarProdutoAleatorio(index, pedidoId) {
    const produto = produtos[index % produtos.length];
    return {
        produto_id: `${produto.nome}_${pedidoId}_${index + 1}`,
        dimensoes: {...produto.dimensoes }
    };
}

// Função para gerar um pedido com 50 produtos
function gerarPedido(pedidoId) {
    const produtosPedido = [];
    for (let i = 0; i < 50; i++) {
        produtosPedido.push(gerarProdutoAleatorio(i, pedidoId));
    }

    return {
        pedido_id: pedidoId,
        produtos: produtosPedido
    };
}

// Gerar 20 pedidos
function gerarPedidosGrandes() {
    const pedidos = [];
    for (let i = 1; i <= 20; i++) {
        pedidos.push(gerarPedido(i));
    }

    return {
        pedidos: pedidos
    };
}

// Gerar o arquivo
const dados = gerarPedidosGrandes();
const caminhoArquivo = path.join(__dirname, '..', 'examples', 'pedidos-20x50.json');

fs.writeFileSync(caminhoArquivo, JSON.stringify(dados, null, 2));

console.log(`✅ Arquivo gerado com sucesso: ${caminhoArquivo}`);
console.log(`📊 Total de pedidos: ${dados.pedidos.length}`);
console.log(`📦 Total de produtos: ${dados.pedidos.length * 50}`);
console.log(`💾 Tamanho do arquivo: ${(fs.statSync(caminhoArquivo).size / 1024 / 1024).toFixed(2)} MB`);