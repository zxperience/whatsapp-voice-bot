const ffmpeg = require('fluent-ffmpeg');
const { Readable, PassThrough } = require('stream');

/**
 * Converte áudio PCM raw (16-bit, 22050Hz, mono) para OGG/Opus
 * OGG/Opus é o formato aceito pelo WhatsApp para mensagens de áudio
 */
function convertPcmToOgg(pcmBuffer) {
  return new Promise((resolve, reject) => {
    const input = new Readable();
    input.push(pcmBuffer);
    input.push(null);

    const output = new PassThrough();
    const chunks = [];

    output.on('data', (chunk) => chunks.push(chunk));
    output.on('end', () => resolve(Buffer.concat(chunks)));
    output.on('error', reject);

    ffmpeg(input)
      .inputFormat('s16le')
      .inputOptions(['-ar 22050', '-ac 1'])
      .outputFormat('ogg')
      .audioCodec('libopus')
      .audioBitrate('48k')
      .on('error', (err) => reject(new Error(`FFmpeg error: ${err.message}`)))
      .pipe(output, { end: true });
  });
}

/**
 * Converte áudio OGG para WAV (caso precise pré-processar antes do STT)
 */
function convertOggToWav(oggBuffer) {
  return new Promise((resolve, reject) => {
    const input = new Readable();
    input.push(oggBuffer);
    input.push(null);

    const output = new PassThrough();
    const chunks = [];

    output.on('data', (chunk) => chunks.push(chunk));
    output.on('end', () => resolve(Buffer.concat(chunks)));
    output.on('error', reject);

    ffmpeg(input)
      .inputFormat('ogg')
      .outputFormat('wav')
      .audioFrequency(16000)
      .audioChannels(1)
      .on('error', (err) => reject(new Error(`FFmpeg error: ${err.message}`)))
      .pipe(output, { end: true });
  });
}

module.exports = { convertPcmToOgg, convertOggToWav };
