# WhatsApp Voice Bot — ElevenLabs + OpenAI

Bot para WhatsApp que responde mensagens de texto e áudio com voz natural usando ElevenLabs TTS/STT e OpenAI como LLM.

## Arquitetura

```
Cliente WhatsApp
       │
       ▼
  [Webhook POST]
       │
       ▼
┌─────────────────┐     ┌──────────────┐     ┌─────────────┐
│  Message        │────▶│  LLM Service │────▶│ ElevenLabs  │
│  Controller     │     │  (OpenAI)    │     │ TTS / STT   │
└─────────────────┘     └──────────────┘     └─────────────┘
       │                                            │
       ▼                                            ▼
┌─────────────────┐                         ┌─────────────┐
│  WhatsApp       │◀────────────────────────│ Audio Utils │
│  Service        │     áudio ogg/opus      │ (ffmpeg)    │
└─────────────────┘                         └─────────────┘
```

## Estrutura de Pastas

```
src/
├── index.js                 # Entry point — Express server
├── config/
│   └── index.js             # Variáveis de ambiente e validação
├── routes/
│   └── webhook.js           # Rotas GET/POST do webhook
├── controllers/
│   └── messageController.js # Orquestração do fluxo de mensagem
├── services/
│   ├── whatsapp.js          # API do WhatsApp (envio, download)
│   ├── elevenlabs.js        # TTS e STT via ElevenLabs API
│   └── llm.js              # Geração de resposta com OpenAI
└── utils/
    └── audio.js             # Conversão de áudio (PCM → OGG)
```

## Pré-requisitos

- Node.js 18+
- FFmpeg instalado (`brew install ffmpeg` no macOS)
- Conta Meta Business com WhatsApp Business API
- Conta ElevenLabs com API Key
- Conta OpenAI com API Key

## Setup

1. Clone e instale dependências:
```bash
cd AzureTasks/whatsapp-voice-bot
npm install
```

2. Copie o arquivo de ambiente:
```bash
cp .env.example .env
```

3. Preencha as variáveis no `.env`

4. Rode o bot:
```bash
npm run dev
```

5. Exponha localmente com ngrok (para testes):
```bash
ngrok http 3000
```

6. Configure o webhook no Meta Developer Portal:
   - URL: `https://seu-ngrok.ngrok.io/webhook`
   - Verify Token: o mesmo do `.env`
   - Subscribe to: `messages`

## Fluxo de Funcionamento

1. Cliente envia mensagem (texto ou áudio) no WhatsApp
2. Meta envia webhook POST para `/webhook`
3. Se áudio → transcreve com ElevenLabs STT
4. Texto vai pro OpenAI gerar resposta contextual
5. Resposta é convertida em áudio com ElevenLabs TTS
6. Bot envia texto + áudio de volta pro cliente

## Deploy (Azure)

Para deploy em Azure Function ou Container Apps, veja o estudo em:
`../sshclientmongodbs/ESTUDO_ELEVENLABS_VOICE_AI.md`

## Custos Estimados

| Serviço | Custo por interação |
|---------|---------------------|
| ElevenLabs TTS (100 chars) | ~$0.01 |
| ElevenLabs STT (10s áudio) | ~$0.007 |
| OpenAI GPT-4o-mini | ~$0.001 |
| **Total por interação** | **~$0.02** |

~1000 interações/mês ≈ **$20/mês**
