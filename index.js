const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

// 🔧 CONFIG
const BITRIX_WEBHOOK = "https://flexsmart.bitrix24.com.br/rest/19/***/crm.lead.add";

// 🔧 HELPERS
function limparTexto(texto) {
    if (!texto) return "";
    return texto.replace(/_/g, " ").trim();
}

function limparNumero(valor) {
    if (!valor) return "";
    return valor.replace(/\D/g, "");
}

// 🚀 ENDPOINT
app.post("/webhook-form", async (req, res) => {
    const start = Date.now();

    try {
        const body = req.body;
        const campos = body.CAMPOS || {};

        const nome = limparTexto(campos["Nome_Completo"]);
        const empresa = limparTexto(campos["Nome_da_Empresa"]);
        const telefone = limparNumero(campos["Telefone"]);
        const cnpj = limparNumero(campos["CNPJ"]);
        const mensagem = limparTexto(campos["Mensagem"]);

        const protocolo = `FS-${Date.now()}`;

        const payload = {
            fields: {
                TITLE: empresa,
                NAME: nome,
                COMPANY_TITLE: empresa,
                COMMENTS: mensagem,
                UF_CRM_1764106037452: cnpj,
                SOURCE_ID: "MESSENGER",
                SOURCE_DESCRIPTION: `Protocolo: ${protocolo}`,
                PHONE: [
                    {
                        VALUE: telefone,
                        VALUE_TYPE: "MOBILE"
                    }
                ],
                ASSIGNED_BY_ID: "29",
                STATUS_ID: "PREPARATION"
            }
        };

        console.log("📥 Recebido:", JSON.stringify(campos));

        const response = await axios.post(BITRIX_WEBHOOK, payload, {
            timeout: 10000
        });

        console.log("✅ Enviado para Bitrix:", response.data);

        res.status(200).json({
            success: true,
            protocolo
        });

    } catch (error) {
        console.error("❌ ERRO:", error.response?.data || error.message);

        res.status(500).json({
            success: false,
            error: "Erro ao enviar para o CRM"
        });
    } finally {
        console.log(`⏱ Tempo: ${Date.now() - start}ms`);
    }
});

// HEALTHCHECK
app.get("/", (req, res) => {
    res.send("OK");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("🚀 Middleware rodando na porta " + PORT);
});
