import express from 'express';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';

const prisma = new PrismaClient();
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Permite ler o JSON do HTML
app.use(express.json());

// Serve a pasta public
app.use(express.static(path.join(__dirname, '../public')));

// ROTA POST - SALVAR PRODUTO ENCAIXANDO NO SCHEMA REAL
app.post('/api/produtos', async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ sucesso: false, erro: "Corpo vazio." });
    }

    // O front envia 'nome', mas o banco só aceita 'nomeCurto'
    const nomeRecebido = req.body.nome || "Produto Sem Nome";

    // Trata os números e BigInt obrigatórios
    const precoFinal = parseFloat(req.body.preco) || 10.00;
    const estoqueFinal = parseInt(req.body.estoque, 10) || 1;
    const shopIdTratado = req.body.shopId ? BigInt(req.body.shopId) : BigInt(1);

    console.log("Salvando de acordo com as colunas do Prisma:", {
      nomeCurto: nomeRecebido,
      precoFinal,
      shopIdTratado: shopIdTratado.toString()
    });

    // Cria o produto passando APENAS as propriedades válidas mapeadas pelo erro
    const novoProduto = await prisma.produto.create({
      data: {
        nomeCurto: nomeRecebido, // <-- Aqui salvamos o nome no campo que o banco possui!
        // sku não existe no schema atual do Prisma (model Produto). Removido.
        // sku: req.body.sku || `3DH-${Math.floor(100000 + Math.random() * 900000)}`,
        preco: precoFinal,
        estoque: estoqueFinal,
        shopId: shopIdTratado,
        // O campo no banco é `imagens` (String[]). O front envia `urlImagem`.
        imagens: [req.body.urlImagem || 'https://placehold.co/400x400/09090b/fff?text=3DHub'],
        shopeeStatus: "PENDENTE" // Campo string opcional/requerido identificado no log
      }
    });

    // Formata o BigInt para não quebrar o JSON de resposta do Express
    const respostaFormatada = {
      ...novoProduto,
      id: novoProduto.id.toString(),
      shopId: novoProduto.shopId.toString(),
      shopeeItemId: novoProduto.shopeeItemId ? novoProduto.shopeeItemId.toString() : null
    };

    return res.status(201).json({
      sucesso: true,
      mensagem: "Produto gravado com sucesso!",
      produto: respostaFormatada
    });

  } catch (error) {
    console.error("Erro no Prisma ao salvar:", error);
    return res.status(500).json({
      sucesso: false,
      erro: error.message || "Erro ao salvar no banco de dados."
    });
  }
});

// Endpoint usado pelo dashboard para popular a tabela
app.get('/teste-banco', async (req, res) => {
  try {
    const produtos = await prisma.produto.findMany({
      orderBy: { id: 'desc' }
    });

    // Para o dashboard atual, já preenchemos apenas o que existe no model Produto.
    // Campos "nosso_mais_vendido" e "shopee_mais_vendido" são mockados.
    res.json({
      total_produtos: produtos.length,
      nosso_mais_vendido: {
        nome: '---',
        sku: '---',
        vendas: 0
      },
      shopee_mais_vendido: {
        nome: '---',
        categoria: '---',
        insight_3d: '---',
        preco_medio: '---',
        vendas_mes: '---'
      },
      produtos_lista: produtos
        .map(p => ({
          id: p.id.toString(),
          nomeCurto: p.nomeCurto,
          // O dashboard busca `prod.nome` e `prod.sku`
          nome: p.nomeCurto,
          sku: p.id.toString(),
          preco: p.preco,
          estoque: p.estoque
        }))
    });
  } catch (error) {
    console.error('Erro em /teste-banco:', error);
    return res.status(500).json({ erro: 'Erro ao carregar dashboard.' });
  }
});

// ROTA DELETE - EXCLUIR PRODUTO
app.delete('/api/produtos/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ sucesso: false, mensagem: 'ID inválido.' });
    }

    await prisma.produto.delete({ where: { id } });
    return res.status(200).json({ sucesso: true, mensagem: 'Produto deletado com sucesso!' });
  } catch (error) {
    console.error('Erro ao deletar produto:', error);
    return res.status(500).json({ sucesso: false, mensagem: 'Erro ao deletar item.' });
  }
});

// ROTA GET - LISTAGEM
app.get('/api/produtos', async (req, res) => {
  try {
    const produtos = await prisma.produto.findMany({
      orderBy: { id: 'desc' }
    });
    
    const produtosFormatados = produtos.map(p => ({
      ...p,
      id: p.id.toString(),
      shopId: p.shopId.toString(),
      shopeeItemId: p.shopeeItemId ? p.shopeeItemId.toString() : null
    }));

    res.json(produtosFormatados);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao buscar produtos." });
  }
});

// REDIRECIONAMENTOS DE PÁGINAS
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../public', 'dashboard.html')));
app.get('/produtos.html', (req, res) => res.sendFile(path.join(__dirname, '../public', 'produtos.html')));
app.get('/dashboard.html', (req, res) => res.sendFile(path.join(__dirname, '../public', 'dashboard.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando atualizado na porta ${PORT}`);
});