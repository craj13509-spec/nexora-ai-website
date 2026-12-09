export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Server voice key is not configured.' });

  try {
    const { text = '', language_code = 'hi-IN' } = req.body || {};
    if (typeof text !== 'string' || !text.trim() || text.length > 2500) {
      return res.status(400).json({ error: 'Text must contain 1–2500 characters.' });
    }

    // Clean formatting that can make neural speech pause unnaturally.
    const spokenText = text
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/^\s*(?:[-*•]|\d+[.)])\s*/gm, '')
      .replace(/[*_`#]/g, '')
      .replace(/[₹]/g, ' rupees ')
      .replace(/\s*([:;])\s*/g, '$1 ')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{2,}/g, '. ')
      .replace(/\n/g, '. ')
      .replace(/\s+([,.!?।])/g, '$1')
      .replace(/([,.!?।]){2,}/g, '$1')
      .trim();

    const lang = ['hi-IN', 'en-IN'].includes(language_code) ? language_code : 'hi-IN';
    const response = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: spokenText,
        model: 'bulbul:v4-flash',
        speaker: 'kavya_hi_conversational',
        language_code: lang,
        pace: 0.90,
        temperature: 0.35,
        output_audio_codec: 'mp3'
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data?.message || data?.error || 'Sarvam voice request failed.' });
    }
    if (!data.audios || !data.audios[0]) return res.status(502).json({ error: 'No audio was returned.' });

    const audio = Buffer.from(data.audios[0], 'base64');
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Length', String(audio.length));
    return res.status(200).send(audio);
  } catch (error) {
    return res.status(500).json({ error: 'Voice service is temporarily unavailable.' });
  }
}
