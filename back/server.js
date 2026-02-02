import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import shortid from "shortid";

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

const mongoUrl = process.env.MONGO_URL;

// Conexão com o Banco de Dados (Forma correta com feedback)
mongoose.connect(mongoUrl)
  .then(() => {
    console.log("✅ Conexão estabelecida: O servidor está logado no MongoDB!");
  })
  .catch((err) => {
    console.error("❌ Erro ao conectar ao banco:", err);
  });

// Definição do Schema (Tipo 'String' com S maiúsculo e 'required')
const urlSchema = new mongoose.Schema({
    originalUrl: { type: String, required: true },
    shortUrl: { type: String, required: true, unique: true }
});

const Url = mongoose.model("Url", urlSchema);

// Rota para Encurtar URL
app.post("/api/shorten", async (req, res) => {
    try {
        const { originalUrl } = req.body;
        const shortUrl = shortid.generate();
        const newUrl = new Url({ originalUrl, shortUrl });
        await newUrl.save();
        res.status(201).json({ originalUrl, shortUrl });
    } catch (error) {
        res.status(500).json({ error: "Erro ao salvar no banco de dados" });
    }
});

// Rota de Redirecionamento (Corrigido para shortUrl)
app.get("/:shortUrl", async (req, res) => {
    try {
        const { shortUrl } = req.params;
        const url = await Url.findOne({ shortUrl: shortUrl });

        if (url) {
            return res.redirect(url.originalUrl);
        } else {
            return res.status(404).json("URL não encontrada (404)");
        }
    } catch (error) {
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Faz o Express servir os arquivos da pasta 'front'
app.use(express.static(path.join(__dirname, "../front")));

// Rota principal que abre o seu index.html
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../front/index.html"));
});