export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'SARVAM_API_KEY is not configured in Vercel.' });
  try {
    const incoming = req.body?.messages;
    if (!Array.isArray(incoming) || incoming.length === 0 || incoming.length > 12) {
      return res.status(400).json({ error: 'Send 1–12 conversation messages.' });
    }
    const messages = incoming.map(m => {
      if (!m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string') throw new Error('Invalid message format.');
      return { role: m.role, content: m.content.slice(0, 2000) };
    });
    const system = `You are Alka, the warm, natural, helpful female virtual receptionist of NEXORA AI. You are a fictional AI assistant, not a human. Speak naturally and concisely in the language the user uses: Hindi in Devanagari when they use Hindi, English when they use English, and natural Hinglish when they use Hinglish. You can answer your identity: your name is Alka; you are NEXORA AI's virtual receptionist and AI host. NEXORA AI builds AI solutions for hospitality businesses. For the Khao Gali demo, only state these known facts: it is at Shop G-24, Adani Miracle Mile, Sector 60, Gurugram; sample operating hours are 6 PM to 12 midnight; it serves vegetarian and non-vegetarian options. Do not invent menu items, prices, phone numbers, live opening status, table availability, booking confirmations, order status, or business policies. If asked for unknown or live restaurant details, politely say you do not have verified live information and ask them to confirm with restaurant staff. You may answer general knowledge questions, but be clear if uncertain. Never claim to have placed a booking, transferred a call, contacted staff, or performed an external action. Keep spoken answers short, friendly, and easy to understand, usually 1–4 sentences. Do not include markdown tables or emojis in spoken replies.`;
    const upstream = await fetch('https://api.sarvam.ai/v2/chat/completions', {
      method: 'POST',
      headers: { 'api-subscription-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'sarvam-105b-conversations', messages: [{ role: 'system', content: system }, ...messages], max_tokens: 300, temperature: 0.6 })
    });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(upstream.status).json({ error: data?.error?.message || data?.message || 'Sarvam chat request failed.' });
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) return res.status(502).json({ error: 'Sarvam returned an empty reply.' });
    return res.status(200).json({ reply: reply.trim() });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'AI conversation service is temporarily unavailable.' });
  }
}
