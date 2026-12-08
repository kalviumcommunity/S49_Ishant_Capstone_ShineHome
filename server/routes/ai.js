const express = require('express');
const { designs: seedDesigns, products: seedProducts } = require('../data/seedData');

const router = express.Router();

const SHINEHOME_STYLES = ['Japandi', 'Minimalist', 'Scandinavian', 'Modern Luxe', 'Bohemian', 'Industrial'];

const SYNONYM_MAP = {
  zen: ['japandi', 'kyoto', 'minimalist', 'calm'],
  wood: ['walnut', 'oak', 'teakwood', 'acacia'],
  couch: ['sofa', 'living room', 'seating'],
  chair: ['armchair', 'seating', 'cane'],
  light: ['lamp', 'lighting', 'chandelier', 'pendant', 'brass'],
  clean: ['air', 'purifier', 'hepa', 'smart'],
  luxury: ['modern luxe', 'brass', 'marble', 'velvet'],
  luxe: ['modern luxe', 'brass', 'marble', 'velvet'],
  table: ['coffee table', 'walnut', 'kyoto'],
  sleep: ['bedroom', 'bed', 'quiet']
};

const CURATED_TEMPLATES = [
  {
    phrase: 'Japandi Kyoto walnut living room',
    category: 'Japandi',
    matchType: 'Design',
    matchTitle: 'Kyoto Zen Japandi Living Room',
    keywords: ['japandi', 'kyoto', 'zen', 'walnut', 'living', 'minimalist']
  },
  {
    phrase: 'Minimalist walnut coffee table under $400',
    category: 'Furniture · Tables',
    matchType: 'Product',
    matchTitle: 'Kyoto Low Walnut Coffee Table',
    price: 349,
    keywords: ['minimalist', 'walnut', 'coffee', 'table', 'kyoto', 'furniture']
  },
  {
    phrase: 'Scandinavian sunlit linen 3-seater sofa',
    category: 'Scandinavian',
    matchType: 'Design',
    matchTitle: 'Sunlit Scandinavian Living Sanctuary',
    keywords: ['scandinavian', 'nordic', 'sofa', 'linen', 'living', 'sunlit']
  },
  {
    phrase: 'Modern Luxe brushed brass arc floor lamp',
    category: 'Modern Luxe',
    matchType: 'Product',
    matchTitle: 'Aurelia Brass Arc Floor Lamp',
    price: 179,
    keywords: ['modern', 'luxe', 'brass', 'lamp', 'lighting', 'marble', 'floor']
  },
  {
    phrase: 'Minimalist dimmable smart pendant chandelier',
    category: 'Appliances · Lighting',
    matchType: 'Product',
    matchTitle: 'Lumina Smart Pendant Chandelier',
    price: 249,
    keywords: ['minimalist', 'smart', 'pendant', 'chandelier', 'lighting', 'dining']
  },
  {
    phrase: 'Modern Luxe upholstered queen bedroom suite',
    category: 'Modern Luxe',
    matchType: 'Design',
    matchTitle: 'Serene Modern Master Bedroom',
    keywords: ['modern', 'luxe', 'bedroom', 'bed', 'velvet', 'queen', 'serene']
  },
  {
    phrase: 'Quiet HEPA smart home air purifier',
    category: 'Appliances · Smart Home',
    matchType: 'Product',
    matchTitle: 'AeroPure Quiet HEPA Air Purifier',
    price: 299,
    keywords: ['quiet', 'hepa', 'air', 'purifier', 'smart', 'appliances']
  },
  {
    phrase: 'Bohemian rattan cane accent armchair',
    category: 'Bohemian',
    matchType: 'Product',
    matchTitle: 'Sienna Cane Accent Armchair',
    price: 399,
    keywords: ['bohemian', 'cane', 'rattan', 'armchair', 'seating', 'reading']
  }
];

/**
 * Build the structured LLM system prompt grounded in ShineHome's catalog and styles.
 */
function buildSystemPrompt() {
  const designTitles = seedDesigns.map((d) => `${d.title} (${d.category})`).join('; ');
  const productTitles = seedProducts.map((p) => `${p.name} [${p.department}/${p.category}, $${p.price}]`).join('; ');

  return [
    'You are ShineHome AI Search Assistant for an interior design and home decor platform.',
    `Supported design styles: ${SHINEHOME_STYLES.join(', ')}.`,
    `Available curated designs: ${designTitles}.`,
    `Available catalog products: ${productTitles}.`,
    'Given a partial search query, return strict JSON with key "suggestions" containing 4 to 5 concise autocomplete suggestions.',
    'Each suggestion item must have: "phrase" (3-7 words), "category" (style or department), "matchType" ("Design" | "Product" | "Style"), and "matchTitle" (closest ShineHome room or item).'
  ].join('\n');
}

function expandQueryTokens(rawQuery) {
  const baseTokens = rawQuery
    .toLowerCase()
    .split(/\s+/)
    .map((token) => token.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);

  const expanded = new Set(baseTokens);
  for (const token of baseTokens) {
    const synonyms = SYNONYM_MAP[token];
    if (synonyms) {
      synonyms.forEach((syn) => expanded.add(syn));
    }
  }
  return Array.from(expanded);
}

function scoreCandidate(tokens, rawLower, textBlob) {
  const haystack = textBlob.toLowerCase();
  let score = 0;
  if (haystack.includes(rawLower)) {
    score += 12;
  }
  for (const token of tokens) {
    if (haystack.includes(token)) {
      score += 4;
    } else if (haystack.split(/\s+/).some((word) => word.startsWith(token))) {
      score += 2;
    }
  }
  return score;
}

/**
 * Deterministic semantic fallback engine ranked against ShineHome styles, designs, and products.
 */
function buildSemanticFallbackSuggestions(query) {
  const rawLower = query.toLowerCase();
  const tokens = expandQueryTokens(query);

  const catalogCandidates = [
    ...CURATED_TEMPLATES.map((item) => ({
      phrase: item.phrase,
      category: item.category,
      matchType: item.matchType,
      matchTitle: item.matchTitle,
      price: item.price || null,
      score: scoreCandidate(tokens, rawLower, `${item.phrase} ${item.category} ${item.matchTitle} ${item.keywords.join(' ')}`) + 1
    })),
    ...seedDesigns.map((design) => ({
      phrase: (design.title.toLowerCase().includes(design.style.toLowerCase())
        ? design.title
        : `${design.style} ${design.title}`).slice(0, 60),
      category: design.category,
      matchType: 'Design',
      matchId: design._id,
      matchTitle: design.title,
      price: null,
      score: scoreCandidate(tokens, rawLower, `${design.title} ${design.category} ${design.style} ${design.description}`)
    })),
    ...seedProducts.map((product) => ({
      phrase: product.name.toLowerCase().includes(product.style.toLowerCase())
        ? product.name
        : `${product.style} ${product.name}`,
      category: `${product.department} · ${product.category}`,
      matchType: 'Product',
      matchId: product._id,
      matchTitle: product.name,
      price: product.price,
      score: scoreCandidate(tokens, rawLower, `${product.name} ${product.department} ${product.category} ${product.style} ${product.description}`)
    }))
  ];

  const seenPhrases = new Set();
  const ranked = catalogCandidates
    .sort((a, b) => b.score - a.score)
    .filter((entry) => {
      const key = entry.phrase.toLowerCase();
      if (seenPhrases.has(key)) return false;
      seenPhrases.add(key);
      return true;
    });

  return ranked.slice(0, 5).map(({ score, ...suggestion }) => suggestion);
}

function normalizeLlmSuggestions(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);
  const list = Array.isArray(parsed) ? parsed : parsed.suggestions;
  if (!Array.isArray(list) || list.length === 0) {
    return null;
  }

  return list
    .filter((item) => item && typeof item.phrase === 'string' && item.phrase.trim())
    .slice(0, 5)
    .map((item) => ({
      phrase: item.phrase.trim(),
      category: typeof item.category === 'string' && item.category.trim() ? item.category.trim() : 'ShineHome',
      matchType: typeof item.matchType === 'string' && item.matchType.trim() ? item.matchType.trim() : 'Design',
      matchTitle: typeof item.matchTitle === 'string' && item.matchTitle.trim() ? item.matchTitle.trim() : item.phrase.trim()
    }));
}

async function fetchGeminiSuggestions(query) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(6000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
      contents: [{ role: 'user', parts: [{ text: `Autocomplete query: "${query}"` }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.3
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini API responded with status ${response.status}`);
  }
  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  return normalizeLlmSuggestions(text);
}

async function fetchOpenAiSuggestions(query) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    signal: AbortSignal.timeout(6000),
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: `Autocomplete query: "${query}"` }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI API responded with status ${response.status}`);
  }
  const payload = await response.json();
  const text = payload?.choices?.[0]?.message?.content;
  return normalizeLlmSuggestions(text);
}

/**
 * Shared handler for POST /api/ai/autocomplete and GET /api/ai/autocomplete?q=...
 */
async function handleAutocomplete(req, res, next) {
  try {
    const rawQuery = req.method === 'GET' ? req.query.q ?? req.query.query : req.body?.query ?? req.body?.q;

    if (typeof rawQuery !== 'string' || rawQuery.trim().length === 0) {
      return res.status(400).json({
        error: 'A non-empty search query string is required'
      });
    }

    const query = rawQuery.trim().slice(0, 120);

    if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
      try {
        const llmSuggestions = process.env.GEMINI_API_KEY
          ? await fetchGeminiSuggestions(query)
          : await fetchOpenAiSuggestions(query);

        if (llmSuggestions && llmSuggestions.length > 0) {
          return res.status(200).json({
            query,
            source: 'llm',
            suggestions: llmSuggestions
          });
        }
      } catch (llmErr) {
        console.warn(`LLM autocomplete unavailable (${llmErr.message}); using semantic fallback.`);
      }
    }

    const suggestions = buildSemanticFallbackSuggestions(query);
    return res.status(200).json({
      query,
      source: 'ai-semantic-fallback',
      suggestions
    });
  } catch (err) {
    return next(err);
  }
}

router.post('/autocomplete', handleAutocomplete);
router.get('/autocomplete', handleAutocomplete);

module.exports = router;
