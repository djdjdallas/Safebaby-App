import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface AnalysisResult {
  productName: string;
  brand: string;
  estimatedSafety: number;
  analysis: string;
  recommendations: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Validate API key
    if (!ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY is not configured");
    }

    const { image } = await req.json();

    if (!image) {
      throw new Error("No image provided");
    }

    // Call Claude Vision API
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: image,
                },
              },
              {
                type: "text",
                text: `You are SafeBaby, an expert in baby food safety analysis. Analyze this product image (label, ingredients list, or packaging) and provide a safety assessment for infant consumption.

Please extract and analyze:
1. Product name and brand
2. Ingredients list (if visible)
3. Any nutritional information
4. Country of origin or manufacturing location
5. Any certifications (organic, non-GMO, etc.)

Based on your analysis, provide:
1. An estimated safety score from 0-100 (100 being safest)
2. Key concerns about potential contaminants (heavy metals like lead, arsenic, cadmium, mercury are common in baby foods)
3. Recommendations for parents

Respond in this exact JSON format:
{
  "productName": "Product name here",
  "brand": "Brand name here",
  "estimatedSafety": 75,
  "analysis": "Brief analysis of the product including any concerns about ingredients or potential contaminants",
  "recommendations": "Specific recommendations for parents about this product"
}

Important notes:
- If you cannot identify the product clearly, still provide your best estimate
- Be conservative with safety scores - when uncertain, score lower
- Focus on heavy metal contamination risks common in baby foods (rice-based products, root vegetables, fruit juices)
- Consider organic certifications positively but note they don't guarantee absence of heavy metals
- If the image is unclear or not a food product, indicate this in your analysis`,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Claude API error:", errorText);
      throw new Error(`Claude API error: ${response.status}`);
    }

    const data = await response.json();

    // Extract the text content from Claude's response
    const textContent = data.content.find(
      (block: { type: string }) => block.type === "text"
    );

    if (!textContent) {
      throw new Error("No text response from Claude");
    }

    // Parse the JSON response from Claude
    let analysisResult: AnalysisResult;
    try {
      // Extract JSON from the response (Claude might include extra text)
      const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }
      analysisResult = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error("Failed to parse Claude response:", textContent.text);
      // Provide a fallback response
      analysisResult = {
        productName: "Unknown Product",
        brand: "Unknown",
        estimatedSafety: 50,
        analysis: textContent.text,
        recommendations:
          "Unable to fully analyze this product. Please search our database for lab-tested results.",
      };
    }

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Failed to analyze product",
        productName: null,
        brand: null,
        estimatedSafety: null,
        analysis: null,
        recommendations: null,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
