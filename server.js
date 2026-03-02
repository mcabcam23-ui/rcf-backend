const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// De momento, contexto de prueba. Más adelante aquí metemos el texto del RCF.
const rcfContext = `
Este es un contexto de prueba. Aquí iría el texto del RCF
o los trozos relevantes que extraigas del PDF.
`;

app.post('/ask-rcf', async (req, res) => {
  try {
    const question = req.body.question;
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'question requerida' });
    }

    const completion = await client.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content:
            'Eres una IA que responde únicamente usando la información del Reglamento de Circulación Ferroviaria (RCF). ' +
            'Si la respuesta no está claramente en el contexto, di: "No estoy habilitada para contestar eso. Solo puedo responder lo que está recogido en el RCF."',
        },
        {
          role: 'user',
          content: `Pregunta: ${question}\n\nContexto del RCF:\n${rcfContext}`,
        },
      ],
      temperature: 0.2,
    });

    const answer = completion.choices[0]?.message?.content || '';
    res.json({ answer });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'error interno en el backend' });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log('RCF backend escuchando en http://localhost:' + PORT);
});
