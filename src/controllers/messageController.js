const { transcribeAudio } = require('../services/elevenlabs');
const { textToSpeech } = require('../services/elevenlabs');
const { generateResponse } = require('../services/llm');
const { sendTextMessage, sendAudioMessage, downloadMedia, getMediaUrl } = require('../services/whatsapp');

/**
 * Processa mensagem recebida do WhatsApp
 */
async function handleIncomingMessage(message, metadata, contact) {
  const from = message.from;
  const phoneNumberId = metadata.phone_number_id;
  const contactName = contact?.profile?.name || 'Cliente';

  let userText = '';

  // Mensagem de texto
  if (message.type === 'text') {
    userText = message.text.body;
  }

  // Mensagem de áudio → transcrever
  if (message.type === 'audio') {
    console.log(`🎤 Áudio recebido de ${contactName} (${from})`);
    const audioUrl = await getMediaUrl(message.audio.id);
    const audioBuffer = await downloadMedia(audioUrl);
    userText = await transcribeAudio(audioBuffer);
    console.log(`📝 Transcrição: "${userText}"`);
  }

  if (!userText || userText.trim() === '') {
    console.log(`⚠️ Mensagem vazia ou tipo não suportado: ${message.type}`);
    return;
  }

  console.log(`📩 ${contactName} (${from}): ${userText}`);

  // Gera resposta com LLM
  const responseText = await generateResponse(userText, from, contactName);
  console.log(`🤖 Resposta: ${responseText}`);

  // Envia resposta em texto
  await sendTextMessage(phoneNumberId, from, responseText);

  // Converte resposta em áudio e envia
  try {
    const audioBuffer = await textToSpeech(responseText);
    await sendAudioMessage(phoneNumberId, from, audioBuffer);
    console.log(`🔊 Áudio enviado para ${from}`);
  } catch (error) {
    console.error('⚠️ Erro ao gerar/enviar áudio:', error.message);
    // Não é crítico — texto já foi enviado
  }
}

module.exports = { handleIncomingMessage };
