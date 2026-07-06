const axios = require('axios');
const FormData = require('form-data');
const { convertPcmToOgg } = require('../utils/audio');

const ELEVENLABS_API = 'https://api.elevenlabs.io/v1';

/**
 * Converte texto em áudio usando ElevenLabs TTS
 * Retorna Buffer de áudio em OGG/Opus (compatível com WhatsApp)
 */
async function textToSpeech(text) {
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';

  const response = await axios.post(
    `${ELEVENLABS_API}/text-to-speech/${voiceId}?output_format=pcm_22050`,
    {
      text,
      model_id: modelId,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.8,
        style: 0.0,
        use_speaker_boost: true
      }
    },
    {
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json'
      },
      responseType: 'arraybuffer'
    }
  );

  // Converte PCM raw para OGG/Opus (formato aceito pelo WhatsApp)
  const oggBuffer = await convertPcmToOgg(Buffer.from(response.data));
  return oggBuffer;
}

/**
 * Transcreve áudio usando ElevenLabs Speech-to-Text (Scribe)
 * Aceita Buffer de áudio (ogg, mp3, wav, etc.)
 */
async function transcribeAudio(audioBuffer) {
  const form = new FormData();
  form.append('file', audioBuffer, {
    filename: 'audio.ogg',
    contentType: 'audio/ogg'
  });
  form.append('model_id', 'scribe_v1');
  form.append('language_code', 'pt');

  const response = await axios.post(
    `${ELEVENLABS_API}/speech-to-text`,
    form,
    {
      headers: {
        ...form.getHeaders(),
        'xi-api-key': process.env.ELEVENLABS_API_KEY
      }
    }
  );

  return response.data.text || '';
}

/**
 * Lista vozes disponíveis na conta ElevenLabs
 */
async function listVoices() {
  const response = await axios.get(`${ELEVENLABS_API}/voices`, {
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY }
  });
  return response.data.voices.map((v) => ({
    id: v.voice_id,
    name: v.name,
    language: v.labels?.language || 'unknown'
  }));
}

module.exports = { textToSpeech, transcribeAudio, listVoices };
