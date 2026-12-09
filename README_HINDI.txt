NEXORA AI — ALKA SARVAM VOICE UPDATE

इस पैकेज में आपकी मौजूदा वेबसाइट और Sarvam Bulbul v4 Flash के लिए सुरक्षित server-side voice endpoint है। API key वेबसाइट के HTML/JavaScript में नहीं रखी जाती।

महत्वपूर्ण:
- यह पैकेज सीधे GitHub Pages पर voice API नहीं चला सकता। GitHub Pages केवल static hosting है।
- Voice चलाने के लिए इस project को Vercel पर deploy करना होगा।
- अभी Alka के sample FAQ replies वही हैं; यह update सिर्फ उनके बोले जाने की आवाज़ को Sarvam TTS पर बदलता है। यह अभी full AI conversation/phone receptionist नहीं है।

DEPLOY STEPS (मोबाइल से):
1. ZIP extract करें। अंदर का पूरा folder GitHub repository की root में upload/replace करें: index.html, api/tts.js, package.json, vercel.json.
2. https://vercel.com खोलें और GitHub से login करें।
3. Add New → Project → nexora-ai-website repository import करें।
4. Deploy करें।
5. Vercel Project → Settings → Environment Variables खोलें।
6. Name: SARVAM_API_KEY
   Value: Sarvam dashboard से बनाई हुई API key
   Environment: Production (और Preview/Development अगर चाहें)
   Save करें। API key chat, GitHub code या HTML में paste न करें।
7. Deployments में जाकर Redeploy करें ताकि environment variable लागू हो जाए।
8. Vercel द्वारा दी गई https://....vercel.app लिंक खोलें। Try Alka में typed question भेजकर voice जाँचें।

SECURITY:
- API key केवल Vercel Environment Variables में रखें।
- API key कभी index.html या GitHub repository में commit न करें।
- अगर key कभी public हो जाए तो Sarvam dashboard में revoke करके नई key बनाएं।

VOICE CONFIG:
Model: bulbul:v4-flash
Speaker: kavya_hi_conversational
Hindi language_code: hi-IN
English language_code: en-IN

नोट: इस प्रारंभिक integration में English text भी selected Kavya persona से generate होता है। यदि English accent/quality बेहतर चाहिए तो अलग English persona selection अगली iteration में जोड़ें।
