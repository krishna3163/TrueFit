import { Measurement } from "@/components/MeasurementDashboard";

export interface ColorPalette {
  primary: string[];
  secondary: string[];
  neutrals: string[];
  undertone: "warm" | "cool" | "neutral";
}

export interface BodyShapeAnalysis {
  shape: "athletic" | "slim" | "broad" | "curvy" | "pear" | "rectangle";
  characteristics: string[];
  recommendations: string[];
}

export interface StyleRecommendation {
  category: string;
  items: string[];
  reasoning: string;
  confidence: number;
}

export interface StyleGuidance {
  colorPalette: ColorPalette;
  bodyShape: BodyShapeAnalysis;
  recommendations: StyleRecommendation[];
  occasionSuggestions: Record<string, string[]>;
  avoidVsTry: {
    avoid: string[];
    try: string[];
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

/**
 * Google Vision + Gemini Cloud-Based AI Stylist Service
 * Use this if the user provides a Google API key
 */
export async function analyzeWithGoogleVision(
  imageBase64: string,
  measurements: Measurement[],
  apiKey: string
): Promise<StyleGuidance> {
  try {
    // Call Google Vision API for visual analysis
    const visionResponse = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: [
            {
              image: { content: imageBase64 },
              features: [
                { type: "FACE_DETECTION", maxResults: 1 },
                { type: "IMAGE_PROPERTIES", maxResults: 1 },
                { type: "OBJECT_LOCALIZATION", maxResults: 10 }
              ]
            }
          ]
        })
      }
    );

    if (!visionResponse.ok) {
      throw new Error(`Vision API error: ${visionResponse.statusText}`);
    }

    const visionData = await visionResponse.json();

    // Extract skin tone and other visual properties
    const imageProperties =
      visionData.responses[0]?.imagePropertiesAnnotation;
    const faceData = visionData.responses[0]?.faceAnnotations?.[0];

    // Analyze undertone from dominant colors
    const dominantColors = imageProperties?.dominantColors?.colors || [];
    const undertone = analyzeUndertone(dominantColors);

    // Call Gemini API for styling recommendations
    const measurements_text = measurementsToString(measurements);
    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a professional stylist. Based on the following body measurements and visual analysis, provide detailed fashion recommendations.

Body Measurements:
${measurements_text}

Skin Undertone: ${undertone}

Please provide a JSON response with this exact structure:
{
  "colorPalette": {
    "primary": ["color1", "color2", "color3"],
    "secondary": ["color1", "color2"],
    "neutrals": ["color1", "color2"],
    "undertone": "${undertone}"
  },
  "bodyShape": {
    "shape": "athletic|slim|broad|curvy|pear|rectangle",
    "characteristics": ["characteristic1", "characteristic2"],
    "recommendations": ["rec1", "rec2", "rec3"]
  },
  "recommendations": [
    {
      "category": "Tops",
      "items": ["item1", "item2"],
      "reasoning": "why this works",
      "confidence": 0.9
    }
  ],
  "occasionSuggestions": {
    "casual": ["outfit1", "outfit2"],
    "formal": ["outfit1", "outfit2"],
    "business": ["outfit1", "outfit2"]
  },
  "avoidVsTry": {
    "avoid": ["avoid this style"],
    "try": ["try this style"]
  }
}`
                }
              ]
            }
          ]
        })
      }
    );

    if (!geminiResponse.ok) {
      throw new Error(`Gemini API error: ${geminiResponse.statusText}`);
    }

    const geminiData = await geminiResponse.json();
    const responseText =
      geminiData.candidates[0]?.content?.parts[0]?.text || "";

    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse styling recommendations");
    }

    const recommendations = JSON.parse(jsonMatch[0]);
    return recommendations as StyleGuidance;
  } catch (error) {
    console.error("Error analyzing with Google Vision:", error);
    throw error;
  }
}

/**
 * Analyze undertone from color data
 */
function analyzeUndertone(
  colors: Array<{ color: { red: number; green: number; blue: number } }>
): "warm" | "cool" | "neutral" {
  if (colors.length === 0) return "neutral";

  const avgColor = colors.reduce(
    (acc, c) => {
      return {
        red: acc.red + (c.color.red || 0),
        green: acc.green + (c.color.green || 0),
        blue: acc.blue + (c.color.blue || 0)
      };
    },
    { red: 0, green: 0, blue: 0 }
  );

  avgColor.red /= colors.length;
  avgColor.green /= colors.length;
  avgColor.blue /= colors.length;

  // Warm colors: more red/orange, Cool colors: more blue
  const warmScore = avgColor.red - avgColor.blue;

  if (warmScore > 10) return "warm";
  if (warmScore < -10) return "cool";
  return "neutral";
}

/**
 * Convert measurements to readable string
 */
function measurementsToString(measurements: Measurement[]): string {
  return measurements
    .map((m) => `${m.label}: ${m.value} ${m.unit}`)
    .join("\n");
}

/**
 * Generate styling chat response
 */
export async function getStylingChatResponse(
  message: string,
  measurements: Measurement[],
  previousContext: ChatMessage[],
  apiKey: string
): Promise<string> {
  try {
    const contextText = previousContext
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");
    const measurements_text = measurementsToString(measurements);

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a friendly personal fashion stylist. Help answer styling and clothing questions based on the user's body measurements and fashion preferences.

User's Measurements:
${measurements_text}

Previous conversation:
${contextText}

User's current question: ${message}

Provide a helpful, personalized styling advice. Be concise and friendly.`
                }
              ]
            }
          ]
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates[0]?.content?.parts[0]?.text || "";
  } catch (error) {
    console.error("Error getting chat response:", error);
    throw error;
  }
}
