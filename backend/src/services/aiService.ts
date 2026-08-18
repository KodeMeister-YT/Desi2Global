// ============================================================================
// aiService
//
// Converts basic seller-provided product info into an international-ready
// listing (title, description, keywords, etc).
//
// If an LLM API key is configured (OPENAI_API_KEY), this service calls the
// OpenAI Chat Completions API. If no key is present, or the call fails for
// any reason, it ALWAYS falls back to a realistic mock generator so the demo
// never breaks mid-presentation.
// ============================================================================

import { AIListingContent } from "../models/types";

export interface AIListingInput {
  name: string;
  category: string;
  description: string;
  origin: string;
  price: number;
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
  "highlights": string[] (3-4 short bullet highlights)
}

Product name: ${input.name}
Category: ${input.category}
Seller description: ${input.description}
Origin: ${input.origin}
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
    generatedAt: new Date().toISOString(),
    source: "mock",
  };
}

function titleCase(input: string): string {
  return input
    .split(" ")
    .map((word) =>
      word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word
    )
    .join(" ");
}
