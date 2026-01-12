import fs from "fs";
import path from "path";
import natural from "natural";

const TfIdf = natural.TfIdf;

let tfidf: natural.TfIdf | null = null;
let documents: string[] = [];

function loadDocuments() {
  if (tfidf) return;

  tfidf = new TfIdf();

  const filePath = path.join(process.cwd(), "data", "knowledge.txt");
  const text = fs.readFileSync(filePath, "utf-8");

  documents = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  documents.forEach((doc) => tfidf!.addDocument(doc));
}

export function retrieveRelevant(query: string, topK = 3) {
  loadDocuments();

  if (!tfidf) return [];

  const results: { text: string; score: number }[] = [];

  for (let i = 0; i < documents.length; i++) {
    const score = tfidf.tfidf(query, i);
    results.push({ text: documents[i], score });
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((r) => r.text);
}
