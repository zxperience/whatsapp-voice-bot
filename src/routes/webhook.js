const { handleIncomingMessage } = require('../controllers/messageController');

/**
 * GET /webhook — Verificação do webhook pelo Meta
 */
function webhookVerify(req, res) {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('✅ Webhook verificado com sucesso');
    return res.status(200).send(challenge);
  }

  console.warn('⚠️ Verificação do webhook falhou');
  res.sendStatus(403);
}

/**
 * POST /webhook — Recebe mensagens do WhatsApp
 */
async function webhookHandler(req, res) {
  // Responde 200 imediatamente (Meta exige resposta rápida)
  res.sendStatus(200);

  try {
    const entry = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;

    // Ignora se não for mensagem
    if (!value?.messages?.[0]) return;

    const message = value.messages[0];
    const metadata = value.metadata;
    const contact = value.contacts?.[0];

    await handleIncomingMessage(message, metadata, contact);
  } catch (error) {
    console.error('❌ Erro no webhook:', error.message);
  }
}

module.exports = { webhookVerify, webhookHandler };
