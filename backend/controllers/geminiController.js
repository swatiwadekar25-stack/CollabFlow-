

import { GoogleGenAI } from "@google/genai";

const createGeminiHandler = (
  task,
  createClient = () =>
    new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
) => async (req, res) => {
  try {
    const { content, projectName, description, technologies } = req.body;

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        message: "Please provide content for Gemini.",
      });
    }

    if (content.length > 10000) {
      return res.status(400).json({
        message: "Content must be 10,000 characters or fewer.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        message: "Gemini AI is not configured.",
      });
    }

    const instructions = {
      explain: "Explain the following code or content clearly. Use simple language and examples where useful.",
      docs: "Generate detailed, well-structured technical documentation for the following content.",
      readme: "Generate a professional README.md in Markdown format. Include project overview, features, technologies, installation, setup, usage and available information. Do not invent missing details.",
    };

    const projectContext = [
      projectName ? `Project name: ${projectName}` : "",
      description ? `Description: ${description}` : "",
      Array.isArray(technologies)
        ? `Technologies: ${technologies.join(", ")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    const prompt = [
      instructions[task],
      projectContext,
      "Content:",
      content.trim(),
    ]
      .filter(Boolean)
      .join("\n\n");

    const ai = createClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    return res.status(200).json({
      answer: response.text || "Gemini returned an empty response.",
    });
  } catch (error) {
    console.error(`Gemini ${task} request failed:`, {
      message: error.message,
      status: error.status,
      code: error.code,
    });

    return res.status(502).json({
      message: "Gemini could not process your request. Please try again.",
    });
  }
};

const explainContent = createGeminiHandler("explain");
const generateDocs = createGeminiHandler("docs");
const generateReadme = createGeminiHandler("readme");

export {
  createGeminiHandler,
  explainContent,
  generateDocs,
  generateReadme,
};
