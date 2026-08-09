import { GoogleGenAI, Type } from "@google/genai";
import { AIVerification } from "../models/Complaint";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper to check if a string is a valid base64 image data URI or fetch if it's an HTTP URL
const getImageData = async (imageUri: string) => {
  if (imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
    try {
      const response = await fetch(imageUri);
      if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const mimeType = response.headers.get('content-type') || 'image/jpeg';
      return {
        mimeType,
        data: buffer.toString('base64')
      };
    } catch (e) {
      console.error("Error fetching HTTP image:", e);
      return null;
    }
  }

  const matches = imageUri.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    return null;
  }
  return {
    mimeType: matches[1],
    data: matches[2]
  };
};

export async function analyzeCitizenSubmission(imageUri: string, locationStr: string): Promise<AIVerification> {
  const parsedImage = await getImageData(imageUri);
  
  if (!parsedImage) {
      return {
          isAuthentic: false,
          confidenceScore: 0,
          detectedCategory: 'Unknown',
          isValidCivicIssue: false,
          reason: "Invalid image format. Expected base64 data URI."
      };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          {
            text: `Analyze the provided image for a civic issue report. Determine if it's a genuine photo of a civic issue (pothole, garbage, water leak, broken streetlight, etc.) or a fake/stock/tampered image. Note that the citizen is reporting from location: ${locationStr}. Extract the category, evaluate authenticity, and decide if it's a valid issue. Check for critical hazards (exposed wires, deep manholes, etc.) to help prioritize.`
          },
          {
            inlineData: {
              mimeType: parsedImage.mimeType,
              data: parsedImage.data,
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isAuthentic: { type: Type.BOOLEAN, description: "True if the image appears to be a genuine, real-world photo taken by a user, not a stock photo, AI generated, or digitally altered." },
            confidenceScore: { type: Type.NUMBER, description: "Confidence score of the authenticity check from 0.0 to 1.0" },
            detectedCategory: { type: Type.STRING, description: "The type of civic issue detected (e.g., Pothole, Garbage, Water Leakage, Exposed Wires)" },
            isValidCivicIssue: { type: Type.BOOLEAN, description: "True if the image actually depicts a valid municipal civic issue that needs attention." },
            reason: { type: Type.STRING, description: "A brief reason explaining the analysis." },
            isCriticalHazard: { type: Type.BOOLEAN, description: "True if the issue poses an immediate critical danger (e.g., exposed live wires, deep open manhole, major gas/water pipe burst)." }
          },
          required: ["isAuthentic", "confidenceScore", "detectedCategory", "isValidCivicIssue", "reason", "isCriticalHazard"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      isAuthentic: result.isAuthentic || false,
      confidenceScore: result.confidenceScore || 0,
      detectedCategory: result.detectedCategory || 'Unknown',
      isValidCivicIssue: result.isValidCivicIssue || false,
      reason: result.reason || 'Failed to parse AI response.',
      // We pass isCriticalHazard as part of the analysis but we might just use the reason or map it.
      // Let's add it to AIVerification or handle it in the controller. 
    } as AIVerification & { isCriticalHazard?: boolean };
  } catch (error) {
    console.error("AI Verification Error:", error);
    return {
      isAuthentic: false,
      confidenceScore: 0,
      detectedCategory: 'Error',
      isValidCivicIssue: false,
      reason: "AI verification service is currently unavailable."
    };
  }
}

export async function verifyResolutionMatch(beforeImageUri: string, afterImageUri: string): Promise<{ beforeAfterMatch: boolean, reason: string }> {
  const parsedBefore = await getImageData(beforeImageUri);
  const parsedAfter = await getImageData(afterImageUri);

  if (!parsedBefore || !parsedAfter) {
    return { beforeAfterMatch: false, reason: "Invalid image formats." };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          {
            text: "You are an AI auditor. Compare these two images. The first is a 'Before' photo of a civic issue. The second is an 'After' photo showing the repaired state. Verify two things: 1) Are both photos taken at the exact same physical location (check background, structures, road layout)? 2) Has the civic issue been genuinely resolved in the 'After' photo?"
          },
          {
            inlineData: { mimeType: parsedBefore.mimeType, data: parsedBefore.data }
          },
          {
            inlineData: { mimeType: parsedAfter.mimeType, data: parsedAfter.data }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            beforeAfterMatch: { type: Type.BOOLEAN, description: "True if both images are of the exact same location AND the issue has been successfully resolved." },
            reason: { type: Type.STRING, description: "Explanation of why the match is valid or invalid." }
          },
          required: ["beforeAfterMatch", "reason"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      beforeAfterMatch: result.beforeAfterMatch || false,
      reason: result.reason || 'AI analysis failed.'
    };
  } catch (error) {
    console.error("AI Match Error:", error);
    return { beforeAfterMatch: false, reason: "AI matching service is currently unavailable." };
  }
}
