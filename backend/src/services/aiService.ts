// ============================================================================
// aiService
//
// Converts basic seller-provided product info into an international-ready
// listing (title, description, short description, keywords, category,
// highlights, material summary and craft story).
//
// If an LLM API key is configured (OPENAI_API_KEY), this service calls the
// OpenAI Chat Completions API. If no key is present, or the call fails for
// any reason, it ALWAYS falls back to a realistic mock generator so the demo
// never breaks mid-presentation. The seller always remains in control: this
// service only ever *proposes* content - nothing here publishes a product.
// ============================================================================

import { AIListingContent } from "../models/types";

export interface AIListingInput {
  name: string;
  category: string;
  description: string;
  origin: string;
  price: number;
  material?: string;
}

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export async function generateListing(
  input: AIListingInput
): Promise<AIListingContent> {
  if (OPENAI_API_KEY) {
    try {
      return await generateWithLLM(input);
    } catch (err) {
      console.warn(
        "[aiService] LLM call failed, falling back to mock listing:",
        (err as Error).message
      );
      return generateMockListing(input);
    }
  }
  return generateMockListing(input);
}

async function generateWithLLM(
  input: AIListingInput
): Promise<AIListingContent> {
  const prompt = `You are an assistant that turns a small Indian artisan's basic product
information into an international marketplace-ready listing. Respond ONLY with
strict JSON matching this shape:
{
  "title": string,
  "description": string (2-3 sentences, international-friendly wording),
  "shortDescription": string (one sentence),
  "keywords": string[] (5 search keywords),
  "suggestedCategory": string,
  "highlights": string[] (3-4 short bullet highlights),
  "craftStory": string (1-2 sentences on the artisan/regional craft behind this product),
  "material": string (short summary of materials/technique used)
}

Product name: ${input.name}
Category: ${input.category}
Seller description: ${input.description}
Origin: ${input.origin}
Material (if provided by seller): ${input.material || "not specified"}
Price (INR): ${input.price}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI response missing content");
  }

  const parsed = JSON.parse(content);

  return {
    title: parsed.title,
    description: parsed.description,
    shortDescription: parsed.shortDescription,
    keywords: parsed.keywords ?? [],
    suggestedCategory: parsed.suggestedCategory ?? input.category,
    highlights: parsed.highlights ?? [],
    craftStory: parsed.craftStory ?? defaultCraftStory(input),
    material: parsed.material ?? input.material,
    generatedAt: new Date().toISOString(),
    source: "llm",
  };
}

/**
 * Realistic mock AI listing generator. Used whenever no LLM API key is
 * configured, or the LLM call fails. This keeps the hackathon demo working
 * 100% of the time regardless of network/API availability.
 */
export function generateMockListing(
  input: AIListingInput
): AIListingContent {
  const cleanName = input.name.trim();
  const originShort = input.origin.split(",")[0]?.trim() || input.origin;

  const title = titleCase(`Handcrafted ${cleanName}`);

  const description = `Handcrafted by artisans in ${input.origin}, this ${cleanName.toLowerCase()} combines authentic Indian craftsmanship with contemporary everyday style. Made using traditional techniques passed down through generations, it brings a distinctive piece of Indian heritage to homes around the world.`;

  const shortDescription = `Authentic handcrafted ${cleanName.toLowerCase()} from ${originShort}, India.`;

  const keywords = [
    `${originShort} craft`,
    "Indian handicraft",
    `handmade ${input.category.toLowerCase()}`,
    `${originShort} artisan`,
    "traditional Indian design",
  ];

  const highlights = [
    `100% handmade by ${originShort} artisans`,
    "Authentic traditional craftsmanship",
    "Ethically sourced materials",
    "Supports Indian artisan livelihoods",
  ];

  return {
    title,
    description,
    shortDescription,
    keywords,
    suggestedCategory: input.category,
    highlights,
    craftStory: defaultCraftStory(input),
    material: input.material,
    generatedAt: new Date().toISOString(),
    source: "mock",
  };
}

function defaultCraftStory(input: AIListingInput): string {
  const originShort = input.origin.split(",")[0]?.trim() || input.origin;
  return `Handcrafted by artisans in ${originShort}, using traditional techniques passed down through generations. Demo/seeded craft story for this prototype.`;
}

/**
 * "Improve Description" - takes the current description and returns a
 * more polished, international-friendly rewrite. Same LLM-or-mock fallback
 * pattern as generateListing so it works without an API key.
 */
export async function improveDescription(
  currentDescription: string,
  input: Pick<AIListingInput, "name" | "origin">
): Promise<string> {
  if (OPENAI_API_KEY) {
    try {
      return await improveDescriptionWithLLM(currentDescription, input);
    } catch (err) {
      console.warn(
        "[aiService] LLM improve-description call failed, falling back to mock:",
        (err as Error).message
      );
      return mockImproveDescription(currentDescription, input);
    }
  }
  return mockImproveDescription(currentDescription, input);
}

async function improveDescriptionWithLLM(
  currentDescription: string,
  input: Pick<AIListingInput, "name" | "origin">
): Promise<string> {
  const prompt = `Rewrite the following product description to be more polished and
international-buyer-friendly, in 2-3 sentences. Respond with ONLY the rewritten
description text, no JSON, no quotes.

Product: ${input.name}
Origin: ${input.origin}
Current description: ${currentDescription}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.6,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("OpenAI response missing content");
  }
  return content;
}

function mockImproveDescription(
  currentDescription: string,
  input: Pick<AIListingInput, "name" | "origin">
): string {
  const originShort = input.origin.split(",")[0]?.trim() || input.origin;
  return `${currentDescription.trim()} Every piece is finished by hand in ${originShort}, making it a distinctive addition for international buyers seeking authentic Indian craftsmanship.`;
}

/**
 * Translates seller-provided local-language text into English. Used for
 * the AI Listing Assistant's "translation moment" - the seller types a
 * product description in their own language and sees it translated into
 * an international-friendly English title/description they can use.
 */
export async function translateToEnglish(localText: string): Promise<string> {
  if (OPENAI_API_KEY) {
    try {
      return await translateWithLLM(localText);
    } catch (err) {
      console.warn(
        "[aiService] LLM translation call failed, falling back to mock:",
        (err as Error).message
      );
      return mockTranslate(localText);
    }
  }
  return mockTranslate(localText);
}

async function translateWithLLM(localText: string): Promise<string> {
  const prompt = `Translate the following product description into clear, natural English
suitable for an international marketplace listing. Respond with ONLY the
translation, no quotes, no notes.

Text: ${localText}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("OpenAI response missing content");
  }
  return content;
}

/**
 * Mock translation fallback. This is NOT a real machine-translation
 * engine - it recognizes a small set of known demo phrases (e.g. the
 * Gujarati example from the project brief) and otherwise returns a clearly
 * labelled placeholder so the "translation moment" still demonstrates the
 * intended UX without an API key.
 */
const KNOWN_DEMO_TRANSLATIONS: Record<string, string> = {
  "હાથે બનાવેલી કચ્છી ભરતકામની બેગ": "Handcrafted Kutch Embroidery Bag",
};

function mockTranslate(localText: string): string {
  const trimmed = localText.trim();
  if (KNOWN_DEMO_TRANSLATIONS[trimmed]) {
    return KNOWN_DEMO_TRANSLATIONS[trimmed];
  }
  // Honest fallback: we don't have a real translation engine without an
  // LLM key, so we say so rather than pretending to translate.
  return `[Demo translation unavailable without an AI key] ${trimmed}`;
}

function titleCase(input: string): string {
  return input
    .split(" ")
    .map((word) =>
      word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word
    )
    .join(" ");
}
