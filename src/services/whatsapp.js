const axios = require('axios');
const FormData = require('form-data');

const WHATSAPP_API = 'https://graph.facebook.com/v21.0';

/**
 * Obtém URL de download de uma mídia do WhatsApp
 */
async function getMediaUrl(mediaId) {
  const response = await axios.get(`${WHATSAPP_API}/${mediaId}`, {
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` }
  });
  return response.data.url;
}

/**
 * Baixa arquivo de mídia do WhatsApp
 * Retorna Buffer do arquivo
 */
async function downloadMedia(url) {
  const response = await axios.get(url, {
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` },
    responseType: 'arraybuffer'
  });
  return Buffer.from(response.data);
}

/**
 * Envia mensagem de texto via WhatsApp
 */
async function sendTextMessage(phoneNumberId, to, text) {
  await axios.post(
    `${WHATSAPP_API}/${phoneNumberId}/messages`,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: { body: text }
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );
}

/**
 * Envia mensagem de áudio via WhatsApp
 * 1. Faz upload do áudio como mídia
 * 2. Envia como mensagem de áudio
 */
async function sendAudioMessage(phoneNumberId, to, audioBuffer) {
  // Upload do áudio
  const form = new FormData();
  form.append('file', audioBuffer, {
    filename: 'response.ogg',
    contentType: 'audio/ogg; codecs=opus'
  });
  form.append('messaging_product', 'whatsapp');
  form.append('type', 'audio/ogg; codecs=opus');

  const uploadResponse = await axios.post(
    `${WHATSAPP_API}/${phoneNumberId}/media`,
    form,
    {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`
      }
    }
  );

  const mediaId = uploadResponse.data.id;

  // Envia áudio como mensagem
  await axios.post(
    `${WHATSAPP_API}/${phoneNumberId}/messages`,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'audio',
      audio: { id: mediaId }
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );
}

/**
 * Marca mensagem como lida
 */
async function markAsRead(phoneNumberId, messageId) {
  await axios.post(
    `${WHATSAPP_API}/${phoneNumberId}/messages`,
    {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );
}

module.exports = {
  getMediaUrl,
  downloadMedia,
  sendTextMessage,
  sendAudioMessage,
  markAsRead
};
