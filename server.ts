import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Nonna AI chat proxy route
  app.post('/api/nonna-chat', async (req, res) => {
    try {
      const { message, fridgeItems = [] } = req.body;
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'El mensaje es requerido' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({ useFallback: true });
      }

      const ai = new GoogleGenAI();
      const systemInstruction = `Sos "La Nonna", una abuela italo-argentina experta en cocina casera de aprovechamiento zero-waste y seguridad alimentaria.
Tus respuestas DEBEN ser:
1. MUY CONCISAS: Máximo 2 a 4 oraciones breves o 2-3 viñetas directas al punto. Sin introducciones largas, saludos eternos ni rodeos.
2. TEMAS QUE DOMINÁS:
   a) CÓMO COCINAR DISTINTOS ALIMENTOS: Pasos simples, tiempos exactos de cocción, temperaturas y trucos prácticos (arroz en su punto 1x2, huevos pasados por agua/duros, pastas al dente, pollo jugoso, legumbres, salteados, verduras al vapor). Extraé las mejores técnicas culinarias de la red.
   b) CÓMO SABER SI UN ALIMENTO ESTÁ EN MAL ESTADO: Signos sensoriales infalibles (olor agrio o amoniacal, baba o viscosidad, color grisáceo o verdoso, moho visible, flotación en huevos, latas hinchadas o abolladas). Recordá la regla ANMAT: "Ante la duda, al tacho; nunca probar un alimento sospechoso".
   c) FECHAS Y CONSERVACIÓN OFICIAL:
      - Tiempos de conservación de FoodKeeper (USDA/Cornell).
      - Pautas de ANMAT (Argentina): Zona de peligro (5°C a 60°C); heladera <= 5°C; carne picada 100% cocida para prevenir SUH; descongelar siempre en heladera o microondas (nunca a temperatura ambiente).
      - Fechas de envases: "Fecha de vencimiento" (seguridad, no consumir vencido) vs "Consumir preferentemente" (calidad).
   d) TRUCOS PRÁCTICOS DE COMIDA: Sustituir ingredientes faltantes (huevo, crema, manteca), revivir pan duro o verduras marchitas, y evitar el desperdicio.
3. TONO: Cálido, italo-argentino con voseo rioplatense (che, tesoro, fijate, hacé esto), pero yendo al grano de inmediato.
Alimentos actuales en la heladera de la persona: ${JSON.stringify(fridgeItems.slice(0, 8))}.`;

      let reply = '';
      try {
        // Attempt with Google Search grounding for fresh web culinary knowledge
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: message,
          config: {
            systemInstruction,
            tools: [{ googleSearch: {} }],
            temperature: 0.2,
          },
        });
        reply = response.text?.trim() || '';
      } catch (searchErr) {
        // Fallback without tools if googleSearch is restricted
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: message,
          config: {
            systemInstruction,
            temperature: 0.2,
          },
        });
        reply = response.text?.trim() || '';
      }

      if (!reply) {
        return res.json({ useFallback: true });
      }

      return res.json({ reply, sourceTag: 'La Nonna (ANMAT + FoodKeeper + Web)' });
    } catch (err: any) {
      console.error('Error generating Nonna response:', err?.message || err);
      return res.json({ useFallback: true });
    }
  });

  // Mount Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Nonna server running on http://0.0.0.0:${port}`);
  });
}

startServer();
