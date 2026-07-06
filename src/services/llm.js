const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Memória de conversas por número de telefone
const conversations = new Map();

// Tempo máximo de sessão (30 minutos sem interação)
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

const SYSTEM_PROMPT = `Você é a Sofia, assistente virtual da Sorocaba Refrescos.
Você atende clientes por WhatsApp com simpatia, objetividade e profissionalismo.

Você pode ajudar com:
- Consulta e envio de 2ª via de boletos
- Informações sobre equipamentos (geladeiras, freezers, chopeiras)
- Status de pedidos e entregas
- Horários de funcionamento e contato
- Dúvidas gerais sobre produtos e serviços

Regras:
- Responda sempre em português brasileiro
- Seja breve e direta (máximo 2-3 frases por resposta, pois será convertido em áudio)
- Se não souber algo específico, diga que vai transferir para um atendente humano
- Nunca invente informações sobre valores, datas ou status de pedidos
- Seja simpática mas profissional
- Use linguagem natural e conversacional (vai virar áudio)`;

/**
 * Gera resposta usando o LLM (OpenAI)
 */
async function generateResponse(userMessage, userId, contactName) {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  // Limpa sessões expiradas
  cleanExpiredSessions();

  // Recupera ou cria sessão
  let session = conversations.get(userId);
  if (!session) {
    session = { messages: [], lastActivity: Date.now() };
    conversations.set(userId, session);
  }

  session.lastActivity = Date.now();
  session.messages.push({ role: 'user', content: userMessage });

  // Mantém apenas últimas 10 mensagens
  if (session.messages.length > 10) {
    session.messages = session.messages.slice(-10);
  }

  const response = await openai.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'system', content: `O cliente se chama ${contactName}.` },
      ...session.messages
    ],
    max_tokens: 200,
    temperature: 0.7
  });

  const assistantMessage = response.choices[0].message.content;
  session.messages.push({ role: 'assistant', content: assistantMessage });

  return assistantMessage;
}

/**
 * Remove sessões inativas por mais de SESSION_TIMEOUT_MS
 */
function cleanExpiredSessions() {
  const now = Date.now();
  for (const [userId, session] of conversations.entries()) {
    if (now - session.lastActivity > SESSION_TIMEOUT_MS) {
      conversations.delete(userId);
    }
  }
}

/**
 * Reseta conversa de um usuário
 */
function resetConversation(userId) {
  conversations.delete(userId);
}

module.exports = { generateResponse, resetConversation };
