require('dotenv').config();
const express = require('express');
const { webhookVerify, webhookHandler } = require('./routes/webhook');

const app = express();
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// WhatsApp Webhook - Verificação (GET)
app.get('/webhook', webhookVerify);

// WhatsApp Webhook - Mensagens (POST)
app.post('/webhook', webhookHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🤖 WhatsApp Voice Bot rodando na porta ${PORT}`);
  console.log(`📡 Webhook URL: /webhook`);
});
