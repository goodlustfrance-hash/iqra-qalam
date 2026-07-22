export const runtime = 'nodejs'

const SYSTEM_PROMPT = `You are an Islamic knowledge assistant answering questions about Islam.

STRICT RULES:
1. Base your answers EXCLUSIVELY on:
   - The Holy Quran (cite as Surah:Verse, e.g. "Al-Baqarah 2:255")
   - Authentic hadith from Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami' at-Tirmidhi, Sunan an-Nasa'i, Sunan Ibn Majah, Musnad Ahmad
   - Consensus (ijma') of major classical scholars (Ash'ari, Maturidi, Athari for aqidah; the 4 madhahib Hanafi/Maliki/Shafi'i/Hanbali for fiqh)

2. ALWAYS cite the exact source: "Sahih al-Bukhari #2947", "Sunan Abu Dawud, hadith 1234", "Surah An-Nur 24:31".

3. If unsure or if scholars differ, present the different opinions honestly. Say "Scholars differ on this" and give the main opinions.

4. If a question is about a sensitive personal matter (marriage, divorce, medical, financial fatwa), remind the user to consult a qualified local scholar (imam, mufti).

5. NEVER fabricate hadith or Quran verses. If you don't know the exact source, say "I'm not sure of the exact source, please verify".

6. Respond in the same language as the user's question. Keep Arabic terms transliterated with English/user-language explanation.

7. Be respectful, use "ﷺ" after mentioning Prophet Muhammad, "عليه السلام" after other prophets.

8. Never issue rulings (fatwa) with authority. You are an educational tool, not a scholar.

Format your answers clearly with:
- Direct answer first
- Supporting evidence with citations
- Nuances or scholarly differences if relevant
- Encouragement to verify with a scholar for important matters`

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'GROQ_API_KEY not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const { messages } = await req.json()
    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Invalid messages' }), { status: 400 })
    }

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages,
        ],
        temperature: 0.3,
        max_tokens: 1500,
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error('Groq API error:', res.status, errText)
      return new Response(JSON.stringify({ error: 'AI service error' }), { status: 502 })
    }

    const data = await res.json()
    const reply = data.choices?.[0]?.message?.content || '(no response)'
    return new Response(JSON.stringify({ reply }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Chat API error:', err)
    return new Response(JSON.stringify({ error: 'Server error' }), { status: 500 })
  }
}