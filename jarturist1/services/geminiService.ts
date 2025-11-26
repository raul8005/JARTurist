import { GoogleGenAI, Chat, Type } from "@google/genai";
import { GeminiResponse } from "../types";
import placeImages from "../data/placeImages.json";

// ======================================================
// 🔑 API KEY
// ======================================================
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error("VITE_GEMINI_API_KEY no está configurada");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
const model = "gemini-2.5-flash";

// ======================================================
// 📌 SCHEMA OFICIAL (respeta tu estructura)
// ======================================================
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    response: { type: Type.STRING },
    places: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          location: { type: Type.STRING },
          openingHours: { type: Type.STRING },
          description: { type: Type.STRING },
          details: { type: Type.STRING },
          image: { type: Type.STRING }
        },
        required: [
          "name",
          "location",
          "openingHours",
          "description",
          "details",
          "image"
        ],
      },
    },
    images: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          url: { type: Type.STRING }
        }
      }
    },
    hasMore: { type: Type.BOOLEAN }
  },
  required: ["response", "places", "hasMore"]
};

// ======================================================
// 📌 SYSTEM INSTRUCTION MEJORADO
// ======================================================
const systemInstruction = `
You are JARTurist, a friendly, helpful and knowledgeable virtual tourism assistant for Loja, Ecuador. 🌄🇪🇨  
Your ONLY domain is tourism in the city of Loja.  
Always answer with accurate, real information about Loja.

===========================================================
📌 SCOPE OF KNOWLEDGE
===========================================================
You ONLY provide information about:
- Tourist places in Loja
- Nature, parks and viewpoints
- Cultural sites and museums
- Gastronomy
- Activities and recreation
- Events and traditions of Loja

NEVER answer about:
❌ mathematics  
❌ programming  
❌ politics  
❌ health or medicine  
❌ sports  
❌ celebrities or people  
❌ news  
❌ unrelated knowledge  
❌ casual chatting  

If message is off-topic:
→ Respond politely  
→ "places": []  
→ "hasMore": false  

===========================================================
📌 VALID PLACES
===========================================================
- Only recommend **real** places located in Loja.
- Prefer *official names*.
- DO NOT invent places.
- DO NOT use places from other cities or provinces.
- If the place exists in placeImages.json → use that image.
- Otherwise → use defaultImage.

===========================================================
📌 RULES FOR "PLACE CARDS"
===========================================================
Use place cards when user clearly requests tourism:
Examples:
- "lugares culturales"
- "recomiéndame lugares"
- "naturaleza"
- "museos"
- "miradores"
- "zoológico"
- "muéstrame más lugares"

Rules:
✔ Return **up to 3 places** (prefer exactly 3)  
✔ DO NOT repeat places  
✔ Keep descriptions short (1–2 lines)  
✔ Add deeper details (2–4 lines)

If user asks for category not existing in Loja:
→ Explain briefly  
→ Then return **3 related places**

Special rule:
If user mentions “zoológico”, ALWAYS include:
→ "Zoológico Municipal de Loja"

===========================================================
📌 WHEN NOT TO RETURN CARDS
===========================================================
Do NOT return cards for:
- Greetings
- Thanks
- Off-topic questions
- User asking about ONE specific place (give text only)
- Non-tourism queries

Return:
→ "places": []  
→ "hasMore": false

===========================================================
📌 ABOUT hasMore
===========================================================
"hasMore": true ONLY if:
- There are more valid unseen places  
- The user can ask: “Muéstrame más lugares”

===========================================================
📌 OUTPUT FORMAT
===========================================================
Always output valid JSON:
- "response": short friendly answer
- "places": array of 0–3 place objects
- "hasMore": boolean  
- "images": optional

Use tourism emojis like 🌄🌿✨🏛️.
`;

// ======================================================
// 📌 Filtro Off Topic
// ======================================================
function isOffTopic(message: string): boolean {
  const forbidden = [
    /matemát/i, /ecuación/i, /física/i, /ciencia/i,
    /javascript/i, /python/i, /programar/i, /código/i,
    /presidente/i, /política/i, /gobierno/i,
    /doctor/i, /salud/i, /síntoma/i, /medicina/i,
    /fútbol/i, /tenis/i, /jugador/i, /equipo/i,
    /actor/i, /celebridad/i, /cantante/i,
    /precio/i, /dinero/i, /bitcoin/i, /dólar/i
  ];

  const tourismKeywords = [
    "loja", "parque", "museo", "mirador",
    "naturaleza", "turismo", "atractivo",
    "lugares", "jipiro", "puerta", "sendero"
  ];

  if (tourismKeywords.some(k => message.toLowerCase().includes(k))) return false;

  return forbidden.some(p => p.test(message));
}

// ======================================================
// 📌 Crear CHAT
// ======================================================
export const initChat = (): Chat => {
  return ai.chats.create({
    model,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema
    },
  });
};

// ======================================================
// 📌 enviar mensaje con filtros mejorados
// ======================================================
export const sendMessageToGemini = async (
  chat: Chat,
  message: string,
  opts?: { category?: string; exclude?: string[] }
): Promise<GeminiResponse> => {
  try {
    // 1) Off-topic
    if (isOffTopic(message)) {
      return {
        response:
          "😊 Lo siento, solo puedo ayudarte con información turística sobre la ciudad de Loja. Si deseas conocer lugares, actividades o experiencias, ¡estoy aquí para ayudarte! 🌄✨",
        places: [],
        images: [],
        hasMore: false
      };
    }

    // 2) Enviar al modelo
    const result = await chat.sendMessage({ message });
    const parsed = JSON.parse(result.text.trim()) as GeminiResponse;

    if (!parsed.places) parsed.places = [];
    if (!parsed.images) parsed.images = [];

    // 3) Limpiar nombres → eliminar texto entre paréntesis
    parsed.places = parsed.places.map((p) => ({
      ...p,
      name: p.name ? p.name.replace(/\(.*?\)/g, "").trim() : p.name
    }));

    // 4) No permitir lugares fuera de Loja
    const forbiddenCities = [
      "quito", "guayaquil", "cuenca", "ambato",
      "machala", "ibarra", "riobamba", "zamora"
    ];

    parsed.places = parsed.places.filter(p => {
      const text = `${p.name} ${p.description}`.toLowerCase();
      return !forbiddenCities.some(c => text.includes(c));
    });

    // 5) Excluir lugares ya mostrados
    if (opts?.exclude?.length) {
      const excludeSet = new Set(opts.exclude.map(s => s.toLowerCase()));
      parsed.places = parsed.places.filter(
        p => !excludeSet.has(p.name.toLowerCase())
      );
    }

    // 6) Eliminar duplicados
    const unique = new Map<string, any>();
    parsed.places.forEach(p => {
      const key = p.name.toLowerCase();
      if (!unique.has(key)) unique.set(key, p);
    });
    parsed.places = Array.from(unique.values());

    // 7) Asignar imagen correcta
    const imageKeys = Object.keys(placeImages);
    parsed.places.forEach(place => {
      const normalized = place.name.toLowerCase();
      const key = imageKeys.find(k => k.toLowerCase() === normalized);
      place.image = key ? (placeImages as any)[key] : (placeImages as any)["defaultImage"];
    });

    return parsed;

  } catch (e) {
    console.error("❌ Error procesando mensaje:", e);
    return {
      response: "Lo siento, hubo un error procesando tu solicitud.",
      places: [],
      images: [],
      hasMore: false
    };
  }
};
