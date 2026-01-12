import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { retrieveRelevant } from "@/lib/rag";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, mode, imageBase64 } = body;

    const retrieved = retrieveRelevant(message || "");
    const context = retrieved.join("\n");

    let systemPrompt = `
You are EduRAG, an AI tutor.

Context:
${context}

If outside context, answer normally.
`;

    if (mode === "quiz") systemPrompt += "\nCreate 3 quiz questions.";
    if (mode === "explain") systemPrompt += "\nExplain step-by-step.";
    if (mode === "summarize") systemPrompt += "\nSummarize briefly.";
    if (mode === "teach") systemPrompt += "\nTeach as a mini-lesson.";

    // IMAGE → Gemini
    // -------- IMAGE → GEMINI ----------
// -------- IMAGE → GEMINI (REST - reliable) ----------
// -------- IMAGE → GEMINI (Robust Vision Version) ----------
if (imageBase64) {
  const match = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);

  if (!match) {
    return NextResponse.json({ reply: "Invalid image format." });
  }

  const mimeType = match[1];
  const base64Data = match[2];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text:
                  systemPrompt +
                  "\nCarefully analyze the image and describe what you see in detail.",
              },
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
              {
                text: message || "Explain this image clearly.",
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 512,
        },
      }),
    }
  );

  const data = await response.json();

  console.log("GEMINI RAW RESPONSE:", JSON.stringify(data, null, 2));

  const reply =
    data?.candidates?.[0]?.content?.parts
      ?.map((p: any) => p.text)
      .join("") || "Could not understand the image.";

  return NextResponse.json({ reply });
}




      
    // TEXT → Groq
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
    });

    return NextResponse.json({
      reply: completion.choices[0].message.content,
    });
  } catch (err: any) {
    console.error("BACKEND ERROR:", err);
    return NextResponse.json(
      { error: err?.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
