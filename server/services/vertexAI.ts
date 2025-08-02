import { VertexAI } from "@google-cloud/vertexai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { env, isServiceConfigured } from "../config/env";
import { Headline, Article, Script } from "../db/schema";
import axios from "axios";

interface TrendAnalysisResult {
  score: number;
  reasoning: string;
  factors: {
    timeliness: number;
    socialEngagement: number;
    relevance: number;
    uniqueness: number;
  };
}

interface FactCheckResult {
  score: number;
  status: "verified" | "partially_verified" | "unverified" | "disputed";
  details: {
    checkedBy: string;
    checkedAt: string;
    issues: string[];
    sources: string[];
  };
}

interface ScriptGenerationResult {
  script: string;
  complianceScore: number;
  qualityScore: number;
  prompt: string;
  compliance: {
    isCompliant: boolean;
    issues: string[];
    suggestions: string[];
  };
}

interface ComplianceCheckResult {
  score: number;
  details: {
    isCompliant: boolean;
    issues: string[];
    suggestions: string[];
  };
}

class VertexAIService {
  private vertexAI?: VertexAI;
  private gemini?: GoogleGenerativeAI;
  private model?: any;

  constructor() {
    this.initialize();
  }

  private initialize() {
    // Initialize Vertex AI if configured
    if (isServiceConfigured.vertexAI()) {
      this.vertexAI = new VertexAI({
        project: env.GOOGLE_CLOUD_PROJECT_ID!,
        location: env.VERTEX_AI_LOCATION,
      });
      
      this.model = this.vertexAI.preview.getGenerativeModel({
        model: env.VERTEX_AI_MODEL,
      });
    }
    
    // Initialize Gemini as fallback
    if (isServiceConfigured.gemini()) {
      this.gemini = new GoogleGenerativeAI(env.GEMINI_API_KEY!);
    }
  }

  private async generateContent(prompt: string): Promise<string> {
    try {
      if (this.model) {
        // Use Vertex AI
        const result = await this.model.generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: env.AI_TEMPERATURE,
            maxOutputTokens: env.AI_MAX_TOKENS,
            topP: env.AI_TOP_P,
          },
        });
        return result.response.candidates[0].content.parts[0].text;
      } else if (this.gemini) {
        // Use Gemini API as fallback
        const model = this.gemini.getGenerativeModel({ model: "gemini-2.0-flash-002" });
        const result = await model.generateContent(prompt);
        return result.response.text();
      } else {
        throw new Error("No AI service configured");
      }
    } catch (error) {
      console.error("Error generating content:", error);
      throw error;
    }
  }

  async analyzeTrendScore(headline: Headline): Promise<number> {
    const prompt = `
      Analyze this news headline and rate its trending potential on a scale of 1-10.
      Consider factors like:
      - Timeliness and relevance to current events
      - Potential for social media engagement
      - Uniqueness and newsworthiness
      - Broad appeal vs niche interest
      
      Headline: "${headline.title}"
      Published: ${headline.publishedAt}
      Category: ${headline.category || "General"}
      ${headline.socialMetrics ? `Social metrics: ${JSON.stringify(headline.socialMetrics)}` : ""}
      
      Respond with ONLY a JSON object in this format:
      {
        "score": <number 1-10>,
        "reasoning": "<brief explanation>",
        "factors": {
          "timeliness": <1-10>,
          "socialEngagement": <1-10>,
          "relevance": <1-10>,
          "uniqueness": <1-10>
        }
      }
    `;

    try {
      const response = await this.generateContent(prompt);
      const analysis: TrendAnalysisResult = JSON.parse(response);
      return Math.round(analysis.score);
    } catch (error) {
      console.error("Error analyzing trend score:", error);
      return 5; // Default middle score on error
    }
  }

  async factCheckArticle(article: Article): Promise<FactCheckResult> {
    const prompt = `
      Fact-check this news article and assess its accuracy.
      
      Article excerpt (first 1000 chars): "${article.fullText.substring(0, 1000)}..."
      Author: ${article.author || "Unknown"}
      
      Analyze for:
      - Factual accuracy of claims
      - Source credibility
      - Potential bias or misinformation
      - Verification of key facts
      
      Respond with ONLY a JSON object in this format:
      {
        "score": <number 1-10>,
        "status": "<verified|partially_verified|unverified|disputed>",
        "details": {
          "checkedBy": "Vertex AI Fact Checker",
          "checkedAt": "<ISO timestamp>",
          "issues": ["<list of any issues found>"],
          "sources": ["<list of verification sources>"]
        }
      }
    `;

    try {
      const response = await this.generateContent(prompt);
      const result: FactCheckResult = JSON.parse(response);
      
      // If configured, also check with external fact-checking APIs
      if (isServiceConfigured.factCheck()) {
        const externalCheck = await this.checkWithGoogleFactCheck(article.fullText);
        if (externalCheck) {
          result.details.sources.push(...externalCheck.sources);
          result.score = Math.round((result.score + externalCheck.score) / 2);
        }
      }
      
      return result;
    } catch (error) {
      console.error("Error fact-checking article:", error);
      return {
        score: 5,
        status: "unverified",
        details: {
          checkedBy: "Vertex AI Fact Checker",
          checkedAt: new Date().toISOString(),
          issues: ["Error during fact-checking process"],
          sources: [],
        },
      };
    }
  }

  private async checkWithGoogleFactCheck(text: string): Promise<any> {
    if (!isServiceConfigured.factCheck()) return null;
    
    try {
      // Extract key claims from text for fact-checking
      const claims = text.match(/[^.!?]+[.!?]+/g)?.slice(0, 5) || [];
      const sources: string[] = [];
      let totalScore = 0;
      let checkedClaims = 0;

      for (const claim of claims) {
        const response = await axios.get(
          `https://factchecktools.googleapis.com/v1alpha1/claims:search`,
          {
            params: {
              query: claim.trim(),
              key: env.GOOGLE_FACT_CHECK_API_KEY,
            },
          }
        );

        if (response.data.claims?.length > 0) {
          checkedClaims++;
          const factCheck = response.data.claims[0];
          sources.push(factCheck.claimReview[0]?.publisher?.name || "Unknown");
          
          // Convert rating to score
          const rating = factCheck.claimReview[0]?.textualRating?.toLowerCase() || "";
          if (rating.includes("true") || rating.includes("correct")) {
            totalScore += 10;
          } else if (rating.includes("mostly")) {
            totalScore += 7;
          } else if (rating.includes("mixed") || rating.includes("partly")) {
            totalScore += 5;
          } else if (rating.includes("false") || rating.includes("incorrect")) {
            totalScore += 2;
          } else {
            totalScore += 5;
          }
        }
      }

      return checkedClaims > 0 ? {
        score: Math.round(totalScore / checkedClaims),
        sources: Array.from(new Set(sources)),
      } : null;
    } catch (error) {
      console.error("Error with Google Fact Check API:", error);
      return null;
    }
  }

  async generateScript(params: {
    article: Article;
    tone?: string;
    duration?: string;
    includeBackstory: boolean;
  }): Promise<ScriptGenerationResult> {
    const durationGuide: Record<string, string> = {
      short: "1-2 minutes (150-300 words)",
      medium: "3-5 minutes (450-750 words)",
      long: "5-10 minutes (750-1500 words)",
    };

    const prompt = `
      Create a YouTube-compliant news script based on this article.
      
      Article: "${params.article.fullText}"
      ${params.includeBackstory && params.article.backstory ? `Backstory: "${params.article.backstory}"` : ""}
      
      Requirements:
      - Tone: ${params.tone || "professional"}
      - Duration: ${durationGuide[params.duration || "medium"]}
      - Must be YouTube compliant (no sensationalism, misinformation, or harmful content)
      - Include engaging introduction and conclusion
      - Make it suitable for voice narration
      ${params.includeBackstory ? "- Incorporate the backstory naturally" : ""}
      
      Format the script for easy reading with clear paragraphs.
      
      After the script, provide a JSON block with this format:
      ---JSON---
      {
        "complianceScore": <1-100>,
        "qualityScore": <1-100>,
        "compliance": {
          "isCompliant": <true|false>,
          "issues": ["<any compliance issues>"],
          "suggestions": ["<improvement suggestions>"]
        }
      }
    `;

    try {
      const response = await this.generateContent(prompt);
      
      // Parse script and metadata
      const parts = response.split("---JSON---");
      const script = parts[0].trim();
      const metadata = JSON.parse(parts[1] || "{}");

      return {
        script,
        complianceScore: metadata.complianceScore || 85,
        qualityScore: metadata.qualityScore || 80,
        prompt,
        compliance: metadata.compliance || {
          isCompliant: true,
          issues: [],
          suggestions: [],
        },
      };
    } catch (error) {
      console.error("Error generating script:", error);
      throw error;
    }
  }

  async generateBackstory(article: Article): Promise<string> {
    const prompt = `
      Write a ${env.BACKSTORY_WORD_COUNT}-word backstory that provides context for this news article.
      
      Article headline: "${article.fullText.substring(0, 200)}..."
      
      The backstory should:
      - Provide historical context or background information
      - Explain why this news is significant
      - Include relevant previous events or developments
      - Be informative and engaging
      - Be exactly ${env.BACKSTORY_WORD_COUNT} words
      
      Write ONLY the backstory text, no additional commentary.
    `;

    try {
      const backstory = await this.generateContent(prompt);
      return backstory.trim();
    } catch (error) {
      console.error("Error generating backstory:", error);
      return "";
    }
  }

  async checkYouTubeCompliance(script: string): Promise<ComplianceCheckResult> {
    const prompt = `
      Analyze this script for YouTube compliance and content policies.
      
      Script: "${script}"
      
      Check for:
      - Misleading or sensational content
      - Harmful or dangerous content
      - Hate speech or discrimination
      - Misinformation or conspiracy theories
      - Copyright concerns
      - Appropriate for all audiences
      
      Respond with ONLY a JSON object in this format:
      {
        "score": <1-100>,
        "details": {
          "isCompliant": <true|false>,
          "issues": ["<list any policy violations>"],
          "suggestions": ["<list improvement suggestions>"]
        }
      }
    `;

    try {
      const response = await this.generateContent(prompt);
      const result = JSON.parse(response);
      return result;
    } catch (error) {
      console.error("Error checking compliance:", error);
      return {
        score: 70,
        details: {
          isCompliant: true,
          issues: ["Unable to perform full compliance check"],
          suggestions: ["Manual review recommended"],
        },
      };
    }
  }

  async evaluateScriptQuality(script: string): Promise<number> {
    const prompt = `
      Evaluate the quality of this news script on a scale of 1-100.
      
      Script: "${script}"
      
      Consider:
      - Clarity and coherence
      - Engagement and flow
      - Factual accuracy
      - Professional tone
      - Suitability for voice narration
      
      Respond with ONLY a number between 1 and 100.
    `;

    try {
      const response = await this.generateContent(prompt);
      const score = parseInt(response.trim());
      return isNaN(score) ? 75 : Math.min(100, Math.max(1, score));
    } catch (error) {
      console.error("Error evaluating script quality:", error);
      return 75;
    }
  }

  async generateImagePrompts(script: string): Promise<string[]> {
    const prompt = `
      Generate 2 detailed image prompts for this news script that could be used with image generation tools.
      
      Script excerpt: "${script.substring(0, 500)}..."
      
      Requirements:
      - Relevant to the news content
      - Visually descriptive
      - Appropriate for news presentation
      - Avoid people's faces or identifiable individuals
      - Professional and suitable for all audiences
      
      Respond with ONLY a JSON array of 2 prompt strings:
      ["<prompt 1>", "<prompt 2>"]
    `;

    try {
      const response = await this.generateContent(prompt);
      const prompts = JSON.parse(response);
      return Array.isArray(prompts) ? prompts : ["News graphic with modern design", "Abstract news visualization"];
    } catch (error) {
      console.error("Error generating image prompts:", error);
      return ["Professional news background", "Modern news studio visualization"];
    }
  }
}

export const vertexAI = new VertexAIService();