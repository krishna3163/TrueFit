import { Measurement } from "@/components/MeasurementDashboard";
import { ChatMessage, StyleGuidance } from "./googleStylistService";

/**
 * Local LLM Stylist Service using Transformers.js
 * Runs entirely in the browser without external API calls
 * Uses a quantized model suitable for browser execution
 */

export interface LocalStylistConfig {
  modelName?: string;
  enableGPU?: boolean;
  cacheModels?: boolean;
}

let modelLoaded = false;
let loadingPromise: Promise<void> | null = null;

/**
 * Initialize the local LLM model
 */
export async function initializeLocalStylist(
  config: LocalStylistConfig = {}
): Promise<void> {
  if (modelLoaded) return;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      // Local stylist uses rule-based logic and doesn't require external models
      // This function is kept for API compatibility and future extensibility
      modelLoaded = true;
    } catch (error) {
      console.error("Error initializing local stylist:", error);
      modelLoaded = false;
      throw error;
    }
  })();

  return loadingPromise;
}

/**
 * Analyze body shape from measurements (rule-based, no ML needed)
 */
function analyzeBodyShape(
  measurements: Measurement[]
): { shape: string; recommendations: string[] } {
  const getMeasurement = (label: string) => {
    const m = measurements.find((x) => x.label === label);
    return m ? parseFloat(m.value) : 0;
  };

  const chest = getMeasurement("Chest");
  const waist = getMeasurement("Waist");
  const hips = getMeasurement("Hips");
  const shoulder = getMeasurement("Shoulder");
  const armLength = getMeasurement("Arm Length");

  let shape = "rectangle";
  const recommendations: string[] = [];

  if (chest === 0) {
    // Fallback
    return {
      shape: "rectangle",
      recommendations: [
        "Consult with a tailor for precise measurements",
        "Wear fitted clothes to highlight your natural shape"
      ]
    };
  }

  const chestHipRatio = chest / hips;
  const waistChestRatio = waist / chest;

  // Determine body shape
  if (chestHipRatio > 1.05 && waistChestRatio < 0.7) {
    shape = "athletic";
    recommendations.push(
      "Your athletic build suits tailored and structured clothing"
    );
    recommendations.push("Try fitted shirts that emphasize your shoulders");
    recommendations.push("Avoid oversized or baggy styles");
  } else if (chestHipRatio < 0.95 && waistChestRatio > 0.75) {
    shape = "pear";
    recommendations.push("Balance your silhouette with A-line skirts");
    recommendations.push("Try darker colors on the bottom");
    recommendations.push("Wear tops with interesting details or colors");
  } else if (Math.abs(chest - hips) < 5 && waistChestRatio > 0.6) {
    shape = "curvy";
    recommendations.push("Embrace form-fitting clothes");
    recommendations.push("Try wrap dresses that accentuate your curves");
    recommendations.push("Wear horizontal stripes to define your shape");
  } else if (waistChestRatio < 0.65) {
    shape = "slim";
    recommendations.push("Try layering to add dimension");
    recommendations.push("Wear slightly looser fits for comfort");
    recommendations.push("Horizontal stripes and patterns work well");
  } else if (chest > hips * 1.03) {
    shape = "broad";
    recommendations.push("Wear darker tops and lighter bottoms");
    recommendations.push("Try V-necklines to draw lines downward");
    recommendations.push("Avoid large shoulder details");
  }

  return { shape, recommendations };
}

/**
 * Generate color palette suggestions (rule-based)
 */
function generateColorPalette(
  undertone: "warm" | "cool" | "neutral" = "neutral"
): {
  primary: string[];
  secondary: string[];
  neutrals: string[];
} {
  const palettes = {
    warm: {
      primary: ["Coral", "Terracotta", "Warm Gold", "Burnt Orange", "Warm Red"],
      secondary: ["Mustard", "Warm Brown", "Copper", "Peach", "Rust"],
      neutrals: ["Cream", "Warm Beige", "Warm Gray", "Camel", "Warm Taupe"]
    },
    cool: {
      primary: ["Navy", "Cool Blue", "Jewel Tones", "Cool Purple", "Cool Pink"],
      secondary: ["Ice Blue", "Plum", "Teal", "Lavender", "Silver"],
      neutrals: ["White", "Cool Gray", "Cool Beige", "Charcoal", "Cool Taupe"]
    },
    neutral: {
      primary: ["Black", "White", "True Red", "True Blue", "Purple"],
      secondary: ["Gray", "Brown", "Navy", "Green", "Burgundy"],
      neutrals: ["Cream", "Gray", "Taupe", "Olive", "Stone"]
    }
  };

  return palettes[undertone] || palettes.neutral;
}

/**
 * Generate styling recommendations using rule-based system
 */
export function generateLocalStyleGuidance(
  measurements: Measurement[],
  gender: string = "Male"
): StyleGuidance {
  const { shape, recommendations: shapeRecs } = analyzeBodyShape(measurements);
  const colors = generateColorPalette("warm");

  const categoryRecs = getOccasionRecommendations(shape, gender);

  return {
    colorPalette: {
      primary: colors.primary,
      secondary: colors.secondary,
      neutrals: colors.neutrals,
      undertone: "warm"
    },
    bodyShape: {
      shape: shape as any,
      characteristics: getBodyCharacteristics(shape),
      recommendations: shapeRecs
    },
    recommendations: [
      {
        category: "Tops",
        items: getTopRecommendations(shape, gender),
        reasoning: `Based on your ${shape} body shape, these styles will flatter your proportions.`,
        confidence: 0.85
      },
      {
        category: "Bottoms",
        items: getBottomRecommendations(shape, gender),
        reasoning: `These bottom styles work well with your measurements.`,
        confidence: 0.82
      },
      {
        category: "Outerwear",
        items: getOuterwearRecommendations(shape, gender),
        reasoning: `Outerwear recommendations for your body type.`,
        confidence: 0.78
      }
    ],
    occasionSuggestions: categoryRecs,
    avoidVsTry: {
      avoid: getAvoidList(shape),
      try: getTryList(shape)
    }
  };
}

/**
 * Get body characteristics based on shape
 */
function getBodyCharacteristics(shape: string): string[] {
  const characteristics: Record<string, string[]> = {
    athletic: [
      "Well-defined shoulders",
      "Straight waistline",
      "Proportionate chest and hips",
      "Strong, angular features"
    ],
    slim: [
      "Delicate frame",
      "Straight proportions",
      "Minimal curves",
      "Lean appearance"
    ],
    broad: [
      "Wide shoulders",
      "Narrower hips",
      "Strong upper body",
      "Angular proportions"
    ],
    curvy: [
      "Full bust and hips",
      "Defined waist",
      "Hour-glass proportions",
      "Soft curves"
    ],
    pear: [
      "Narrower shoulders",
      "Fuller hips",
      "Defined waist",
      "Bottom-heavy proportions"
    ],
    rectangle: [
      "Equal bust and hip measurements",
      "Subtle waistline",
      "Straight proportions",
      "Balanced frame"
    ]
  };

  return characteristics[shape] || characteristics.rectangle;
}

/**
 * Get top recommendations
 */
function getTopRecommendations(shape: string, gender: string): string[] {
  const recommendations: Record<string, string[]> = {
    athletic: [
      "Tailored shirts",
      "V-necks to soften angular shoulders",
      "Fitted blazers",
      "Textured fabrics",
      "Horizontal stripes"
    ],
    slim: [
      "Peplum tops",
      "Layered pieces",
      "Texture and patterns",
      "Ruching details",
      "Cropped styles"
    ],
    broad: [
      "V-necklines",
      "Wrap tops",
      "Darker colors",
      "Vertical stripes",
      "Ruched sides"
    ],
    curvy: [
      "Wrap dresses",
      "Fitted styles",
      "Belted tops",
      "Jeweled necklines",
      "Scoop necks"
    ],
    pear: [
      "Statement tops",
      "Embellished details",
      "Cropped shirts",
      "Color on top",
      "Print tops"
    ],
    rectangle: [
      "Fitted styles",
      "Peplum tops",
      "Belted blouses",
      "Layered looks",
      "Textured fabrics"
    ]
  };

  return recommendations[shape] || recommendations.rectangle;
}

/**
 * Get bottom recommendations
 */
function getBottomRecommendations(shape: string, gender: string): string[] {
  const recommendations: Record<string, string[]> = {
    athletic: [
      "Slim-fit jeans",
      "Tailored trousers",
      "Fitted skirts",
      "Capris",
      "Structured pants"
    ],
    slim: [
      "A-line skirts",
      "Wide-leg pants",
      "Flared jeans",
      "Cargo styles",
      "Pleated bottoms"
    ],
    broad: [
      "A-line skirts",
      "Darker bottoms",
      "Wide-leg pants",
      "Maxi skirts",
      "Vertical stripes"
    ],
    curvy: [
      "Figure-hugging jeans",
      "Pencil skirts",
      "High-waisted pants",
      "Bodycon styles",
      "Wrap skirts"
    ],
    pear: [
      "A-line skirts",
      "Dark denim",
      "Wide-leg trousers",
      "Flared jeans",
      "Flowing fabrics"
    ],
    rectangle: [
      "Fitted jeans",
      "Pencil skirts",
      "Tailored pants",
      "Straight-leg styles",
      "High-waisted options"
    ]
  };

  return recommendations[shape] || recommendations.rectangle;
}

/**
 * Get outerwear recommendations
 */
function getOuterwearRecommendations(
  shape: string,
  gender: string
): string[] {
  const recommendations: Record<string, string[]> = {
    athletic: [
      "Structured blazers",
      "Tailored jackets",
      "Biker jackets",
      "Fitted coats",
      "Denim jackets"
    ],
    slim: [
      "Oversized blazers",
      "Long cardigans",
      "Cocoon coats",
      "Layered jackets",
      "Textured blazers"
    ],
    broad: [
      "Open cardigans",
      "Longer jackets",
      "Vertical seams",
      "Wrap coats",
      "Shawl collars"
    ],
    curvy: [
      "Belted blazers",
      "Fitted jackets",
      "Wrap coats",
      "Structured blazers",
      "Tailored jackets"
    ],
    pear: [
      "Cropped jackets",
      "Colored blazers",
      "Embellished jackets",
      "Statement coats",
      "Fitted blazers"
    ],
    rectangle: [
      "Any fitted blazer",
      "Belted coats",
      "Structured jackets",
      "Tailored styles",
      "Peplum jackets"
    ]
  };

  return recommendations[shape] || recommendations.rectangle;
}

/**
 * Get styles to avoid
 */
function getAvoidList(shape: string): string[] {
  const avoid: Record<string, string[]> = {
    athletic: [
      "Oversized silhouettes that hide your figure",
      "Horizontal stripes on shoulders",
      "Heavy fabrics",
      "Shapeless dresses"
    ],
    slim: [
      "Oversized everything",
      "Thin, clingy fabrics",
      "Horizontal stripes",
      "Monochromatic looks that blend you in"
    ],
    broad: [
      "Horizontal stripes on top",
      "Shoulder pads or puffed sleeves",
      "Boat necks",
      "Bright colors on shoulders"
    ],
    curvy: [
      "Shapeless, boxy styles",
      "Tight, restrictive clothing",
      "Baggy fabrics",
      "Horizontal stripes on hips"
    ],
    pear: [
      "Tight, form-fitting bottoms",
      "Fussy details on hips",
      "Horizontal stripes on hips",
      "Bright colors on bottom half"
    ],
    rectangle: [
      "Overly loose clothing",
      "Shapeless dresses",
      "Monochromatic bulk",
      "Completely straight cuts"
    ]
  };

  return avoid[shape] || avoid.rectangle;
}

/**
 * Get styles to try
 */
function getTryList(shape: string): string[] {
  const tryList: Record<string, string[]> = {
    athletic: [
      "Celebrate your shoulders with bold designs",
      "Try cropped styles",
      "Experiment with statement pieces",
      "Wear structured fabrics"
    ],
    slim: [
      "Add volume with layers and textures",
      "Try bold prints and patterns",
      "Wear contrasting color blocks",
      "Experiment with ruffles and details"
    ],
    broad: [
      "Wear V-necks and wrap styles",
      "Try vertical seaming details",
      "Experiment with darker tops and lighter bottoms",
      "Wear longer cardigans and open jackets"
    ],
    curvy: [
      "Embrace form-fitting clothes",
      "Try belted styles to define waist",
      "Wear wrap dresses",
      "Experiment with high-waisted options"
    ],
    pear: [
      "Invest in statement tops",
      "Try A-line skirts",
      "Wear cropped blazers",
      "Experiment with patterned tops"
    ],
    rectangle: [
      "Try peplum styles",
      "Wear belted dresses",
      "Experiment with horizontal stripes",
      "Try ruched or gathered details"
    ]
  };

  return tryList[shape] || tryList.rectangle;
}

/**
 * Get occasion-based suggestions
 */
function getOccasionRecommendations(
  shape: string,
  gender: string
): Record<string, string[]> {
  return {
    casual: [
      "Well-fitted jeans with a flattering top",
      "Casual blazer with tee",
      "Clean sneakers with structured fit",
      "Simple sundress or casual shorts"
    ],
    formal: [
      "Tailored suit or formal dress",
      "Elegant gown that flatters your shape",
      "Structured blazer with dress pants",
      "Flowing evening dress"
    ],
    business: [
      "Tailored blazer and pants",
      "Business dress with structured fit",
      "Pencil skirt with fitted blouse",
      "Professional separates"
    ],
    weekend: [
      "Relaxed fit jeans",
      "Comfortable layered look",
      "Casual dress with sneakers",
      "Athleisure pieces"
    ],
    summer: [
      "Light linen pieces",
      "Breathable cotton tops",
      "Sundresses",
      "Shorts and t-shirts"
    ],
    winter: [
      "Layered pieces",
      "Warm cardigans",
      "Fitted turtlenecks",
      "Structured coats"
    ]
  };
}

/**
 * Generate local chat response without external API
 */
export async function getLocalChatResponse(
  message: string,
  measurements: Measurement[],
  previousContext: ChatMessage[],
  guidance: StyleGuidance
): Promise<string> {
  // Rule-based response system
  const lowerMessage = message.toLowerCase();

  // Common questions handling
  if (
    lowerMessage.includes("fit") ||
    lowerMessage.includes("size") ||
    lowerMessage.includes("will it fit")
  ) {
    return generateFitResponse(measurements, guidance);
  }

  if (
    lowerMessage.includes("color") ||
    lowerMessage.includes("what color")
  ) {
    return generateColorResponse(guidance);
  }

  if (
    lowerMessage.includes("outfit") ||
    lowerMessage.includes("suggest") ||
    lowerMessage.includes("recommendation")
  ) {
    return generateOutfitResponse(guidance);
  }

  if (lowerMessage.includes("body") || lowerMessage.includes("shape")) {
    return generateBodyResponse(guidance);
  }

  // Default response
  return `Based on your measurements and ${guidance.bodyShape.shape} body type, I'm here to help with styling advice! You can ask me about:
- Clothing fit for your measurements
- Color recommendations with your undertone
- Outfit combinations for any occasion
- Style guidance for your body shape

What would you like styling advice on?`;
}

/**
 * Generate fit response
 */
function generateFitResponse(
  measurements: Measurement[],
  guidance: StyleGuidance
): string {
  const chest = measurements.find((m) => m.label === "Chest");
  const hips = measurements.find((m) => m.label === "Hips");

  return `Based on your measurements:
- Chest: ${chest?.value} ${chest?.unit}
- Hips: ${hips?.value} ${hips?.unit}

Your ${guidance.bodyShape.shape} shape typically fits best in ${guidance.recommendations[0]?.items.join(", ")}. 

We recommend checking brand-specific size charts, as vanity sizing varies. Most modern brands run similar to your measurements. Would you like specific brand recommendations?`;
}

/**
 * Generate color response
 */
function generateColorResponse(guidance: StyleGuidance): string {
  const { colorPalette } = guidance;

  return `Based on your ${colorPalette.undertone} undertone, here are your ideal colors:

**Primary Colors:** ${colorPalette.primary.join(", ")}

**Secondary Colors:** ${colorPalette.secondary.join(", ")}

**Neutrals:** ${colorPalette.neutrals.join(", ")}

These colors will enhance your skin tone and complement your natural coloring. Try combining primary colors with neutrals for a timeless look!`;
}

/**
 * Generate outfit response
 */
function generateOutfitResponse(guidance: StyleGuidance): string {
  const topRec = guidance.recommendations.find((r) => r.category === "Tops");
  const bottomRec = guidance.recommendations.find(
    (r) => r.category === "Bottoms"
  );

  return `Here are outfit suggestions for your ${guidance.bodyShape.shape} body type:

**Top Options:** ${topRec?.items.join(", ")}
${topRec?.reasoning}

**Bottom Options:** ${bottomRec?.items.join(", ")}
${bottomRec?.reasoning}

Try combining: A ${topRec?.items[0]} with ${bottomRec?.items[0]} in colors from your palette for a flattering look!`;
}

/**
 * Generate body shape response
 */
function generateBodyResponse(guidance: StyleGuidance): string {
  const { bodyShape } = guidance;

  return `You have an ${bodyShape.shape} body type!

**Characteristics:**
${bodyShape.characteristics.map((c) => `• ${c}`).join("\n")}

**Style Tips:**
${bodyShape.recommendations.map((r) => `• ${r}`).join("\n")}

Focus on these recommendations to enhance your natural proportions and feel confident in your style!`;
}
