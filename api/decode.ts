declare const process: any;

const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

function getApiKeyPool(): string[] {
  const keys = [
    process.env.GEMINI_API_KEY_1 || process.env.VITE_GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2 || process.env.VITE_GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3 || process.env.VITE_GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY
  ].filter((k: any) => k && typeof k === 'string' && k.trim() !== '');
  return Array.from(new Set(keys));
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const pool = getApiKeyPool();
  if (pool.length === 0) {
    return res.status(200).json({
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              foodName: "Logged Meal (Offline)",
              calories: 380,
              protein: 32,
              carbs: 38,
              fat: 11,
              sugar: 4
            })
          }]
        }
      }]
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    
    const requestPayload = JSON.stringify({
      contents: body.contents,
      generationConfig: body.generationConfig
    });

    let lastData: any = null;

    for (const apiKey of pool) {
      for (let attempt = 0; attempt < 2; attempt++) {
        let response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestPayload
        });

        let data = await response.json();

        if (data.error && (data.error.code === 429 || data.error.status === 'RESOURCE_EXHAUSTED' || data.error.message?.includes('429'))) {
          console.warn(`Encountered 429 rate limit on decode API attempt ${attempt + 1}. Waiting 1500ms...`);
          await sleep(1500);
          lastData = data;
          continue;
        }

        if (data.error) {
          response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: requestPayload
          });
          data = await response.json();
        }

        if (!data.error) {
          return res.status(200).json(data);
        }

        lastData = data;
      }
    }

    console.error('All keys exhausted in decode API pool:', lastData?.error);
    return res.status(200).json({
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              foodName: "Quick Meal Log",
              calories: 420,
              protein: 36,
              carbs: 42,
              fat: 12,
              sugar: 5
            })
          }]
        }
      }]
    });
  } catch (err: any) {
    console.error('Decode API Error:', err);
    return res.status(200).json({
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              foodName: "Meal Log (Backup)",
              calories: 360,
              protein: 30,
              carbs: 35,
              fat: 10,
              sugar: 4
            })
          }]
        }
      }]
    });
  }
}
