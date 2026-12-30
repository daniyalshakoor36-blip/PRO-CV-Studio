import "dotenv/config";
import express, { type Request, type Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: "2mb" }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function getApiErrorStatus(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes("API_KEY") || rawMessage.includes("not configured")) {
    return {
      status: 500,
      message: "Gemini API key is missing or invalid. Please check your key in Settings > Secrets.",
    };
  }
  if (rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("403")) {
    return {
      status: 403,
      message: "Permission denied when contacting Gemini API. Please check your API key in Settings > Secrets.",
    };
  }
  if (rawMessage.includes("RESOURCE_EXHAUSTED") || rawMessage.includes("429")) {
    return {
      status: 429,
      message: "AI request limit reached. Please wait a moment and try again.",
    };
  }
  return { status: 500, message: rawMessage || "Failed to generate content with AI." };
}

function sanitizeText(value: unknown, maxLen = 600): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

app.post("/api/generate-cv", async (req: Request, res: Response) => {
  try {
    const fullName = sanitizeText(req.body?.fullName, 120);
    const targetRole = sanitizeText(req.body?.targetRole, 120);
    const education = sanitizeText(req.body?.education, 500);
    const skills = sanitizeText(req.body?.skills, 500);
    const experienceLevel = sanitizeText(req.body?.experienceLevel, 80) || "Early Career / Mid-Level";
    const notes = sanitizeText(req.body?.notes, 1000);
    const tone = sanitizeText(req.body?.tone, 60) || "Professional & Concise";
    const location = sanitizeText(req.body?.location, 120);
    const email = sanitizeText(req.body?.email, 120);
    const phone = sanitizeText(req.body?.phone, 60);

    if (!fullName) {
      res.status(400).json({ error: "Please enter your full name." });
      return;
    }
    if (!education && !skills && !targetRole) {
      res.status(400).json({ error: "Please provide at least your education, skills, or target role." });
      return;
    }

    const ai = getGeminiClient();

    const prompt = [
      `Create a complete, polished, realistic, ATS-friendly CV for the candidate below.`,
      `Candidate details:`,
      `- Full Name: ${fullName}`,
      targetRole ? `- Target Role: ${targetRole}` : "",
      location ? `- Location: ${location}` : "",
      email ? `- Email: ${email}` : "",
      phone ? `- Phone: ${phone}` : "",
      `- Experience Level: ${experienceLevel}`,
      education ? `- Education: ${education}` : "",
      skills ? `- Skills: ${skills}` : "",
      notes ? `- Additional Background / Notes: ${notes}` : "",
      `- Preferred Writing Tone: ${tone}`,
      ``,
      `Instructions:`,
      `1. Write a compelling 3-sentence professional summary tailored to their background and target role. Avoid clichés like "passionate team player" or "dynamic rockstar".`,
      `2. Generate 2 to 3 realistic, relevant experience entries (for Student/Fresher, include internships, freelance work, or academic capstone roles clearly labeled as such) with 3 crisp impact-oriented bullet points each starting with strong action verbs.`,
      `3. Structure their education properly from the input provided.`,
      `4. Organize skills into 2 or 3 clean groups (for example: "Core Skills", "Tools & Technologies", "Soft Skills") expanding thoughtfully on the skills they listed without inventing absurd certifications.`,
      `5. Include 2 standout practical projects matching their domain and skill set.`,
      `6. Include 1 to 2 plausible relevant certifications or training lines (marked as standard industry coursework) only if appropriate, and 1 to 2 languages.`,
      `7. Use clear, realistic dates and keep bullet points concise so the full CV prints cleanly on 1 to 2 A4 pages.`,
      `8. Never invent sensitive personal info (like fake SSNs or street addresses). If email/phone/location were omitted, leave them blank or use clean placeholders like "your.email@example.com".`,
    ]
      .filter(Boolean)
      .join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction:
        "You are an executive resume strategist and ATS optimization specialist. Produce sharp, realistic, grounded resume content with strong verbs, clean grammar, and crisp brevity suitable for A4 print layouts.",
      input: prompt,
      store: false,
      generation_config: { thinking_level: "low" },
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            jobTitle: { type: "string", description: "Target professional headline, 2-5 words" },
            summary: { type: "string", description: "3-sentence executive professional summary" },
            experiences: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  role: { type: "string" },
                  company: { type: "string" },
                  location: { type: "string" },
                  startDate: { type: "string" },
                  endDate: { type: "string" },
                  highlights: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["role", "company", "location", "startDate", "endDate", "highlights"],
              },
            },
            education: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  degree: { type: "string" },
                  school: { type: "string" },
                  location: { type: "string" },
                  startDate: { type: "string" },
                  endDate: { type: "string" },
                  details: { type: "string" },
                },
                required: ["degree", "school", "location", "startDate", "endDate", "details"],
              },
            },
            skillGroups: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: { type: "string" },
                  items: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["category", "items"],
              },
            },
            projects: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  role: { type: "string" },
                  date: { type: "string" },
                  description: { type: "string" },
                },
                required: ["name", "role", "date", "description"],
              },
            },
            certifications: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  issuer: { type: "string" },
                  year: { type: "string" },
                },
                required: ["name", "issuer", "year"],
              },
            },
            languages: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  level: { type: "string" },
                },
                required: ["name", "level"],
              },
            },
          },
          required: [
            "jobTitle",
            "summary",
            "experiences",
            "education",
            "skillGroups",
            "projects",
            "certifications",
            "languages",
          ],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: "AI returned an empty response. Please try again." });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json({ cv: parsed });
  } catch (err) {
    console.error("Error in /api/generate-cv:", err);
    const { status, message } = getApiErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

app.post("/api/improve-text", async (req: Request, res: Response) => {
  try {
    const action = sanitizeText(req.body?.action, 40);
    const jobTitle = sanitizeText(req.body?.jobTitle, 120);
    const company = sanitizeText(req.body?.company, 120);
    const role = sanitizeText(req.body?.role, 120);
    const currentText = sanitizeText(req.body?.currentText, 2000);
    const skills = sanitizeText(req.body?.skills, 500);

    const ai = getGeminiClient();

    if (action === "improve-summary") {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You are a concise executive resume writer. Return only the polished 2-3 sentence summary text, with no quotes, markdown, or extra commentary.",
        input: `Write or improve a crisp, ATS-friendly professional summary (2-3 sentences, max 60 words) for a ${jobTitle || "professional"}.\nSkills: ${skills || "not specified"}\nCurrent draft: ${currentText || "(none — draft a strong opening summary)"}`,
        store: false,
        generation_config: { thinking_level: "low" },
      });
      res.json({ text: interaction.output_text?.trim() || "" });
      return;
    }

    if (action === "generate-bullets" || action === "rewrite-bullets") {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You are an expert resume editor. Output concise, metric-friendly bullet points starting with strong action verbs. Avoid filler words and clichés.",
        input:
          action === "rewrite-bullets" && currentText
            ? `Rewrite these resume bullet points for the role "${role || jobTitle || "Professional"}" at "${company || "a company"}" to be sharper, clearer, and more impactful. Keep 3 to 4 crisp bullets.\nExisting bullets:\n${currentText}`
            : `Generate 3 realistic, high-impact resume bullet points for the role "${role || jobTitle || "Professional"}" at "${company || "a company"}". Keep each bullet under 22 words. Context skills: ${skills || "general"}.`,
        store: false,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              bullets: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["bullets"],
          },
        },
      });
      const parsed = JSON.parse(interaction.output_text?.trim() || '{"bullets":[]}');
      res.json({ bullets: Array.isArray(parsed.bullets) ? parsed.bullets : [] });
      return;
    }

    if (action === "suggest-skills") {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You suggest concise, modern, high-value professional skills for resumes.",
        input: `Suggest 8 relevant, ATS-friendly skills (short 1-3 word phrases) for a "${jobTitle || "Professional"}". Avoid duplicating these existing skills: ${skills || "none"}.`,
        store: false,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              skills: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["skills"],
          },
        },
      });
      const parsed = JSON.parse(interaction.output_text?.trim() || '{"skills":[]}');
      res.json({ skills: Array.isArray(parsed.skills) ? parsed.skills : [] });
      return;
    }

    res.status(400).json({ error: "Unsupported AI action requested." });
  } catch (err) {
    console.error("Error in /api/improve-text:", err);
    const { status, message } = getApiErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FolioCV server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
