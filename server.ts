import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.post('/api/extract', async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: 'Image data is required' });
      }

      let base64Data = imageBase64;
      let mimeType = 'image/jpeg';
      if (imageBase64.includes(',')) {
        const parts = imageBase64.split(',');
        const match = parts[0].match(/:(.*?);/);
        if (match) {
          mimeType = match[1];
        }
        base64Data = parts[1];
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          {
            text: 'Extract the information from this business card. Output Japanese text if it is in Japanese. Keep the labels in the schema.',
          },
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "The person's full name." },
              company: { type: Type.STRING, description: 'The name of the company.' },
              department: { type: Type.STRING, description: 'The department or division.' },
              title: { type: Type.STRING, description: 'The job title or position.' },
              email: { type: Type.STRING, description: 'The email address.' },
              phone: { type: Type.STRING, description: 'The phone number.' },
              address: { type: Type.STRING, description: 'The physical address.' },
              website: { type: Type.STRING, description: 'The website URL.' },
            },
            required: ['name'],
          },
        },
      });

      const jsonStr = response.text?.trim() || '{}';
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error('Error extracting business card:', error);
      res.status(500).json({ error: error.message || 'Failed to extract information' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
