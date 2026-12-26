import type { Proposal } from "./plan.ts";

type Visual = Proposal["visuals"][number];
type Rule = { concept: string; words: RegExp; visuals: Pick<Visual, "component" | "preset" | "reason">[] };

/** Known subjects and the presets that explain them. Works without a network or a key. */
const RULES: Rule[] = [
  {
    concept: "RAG", words: /\bRAG\b|retrieval[- ]augmented/gi,
    visuals: [
      { component: "VisualHero", preset: "rag", reason: "Shows the idea: a question lights up the nearest documents" },
      { component: "VisualDiagram", preset: "rag-ingestion", reason: "Separates the work done before a question" },
      { component: "VisualDiagram", preset: "rag-retrieval", reason: "Shows how candidates are narrowed down" },
      { component: "VisualFlow", preset: "rag-pipeline", reason: "Joins both halves of the system" },
      { component: "VisualTimeline", preset: "rag-answer", reason: "Shows the actual text the model receives and returns" },
      { component: "VisualComparison", preset: "RAG / Fine-tuning", reason: "Answers the most common question about RAG" },
    ],
  },
  {
    concept: "Embeddings", words: /embedding|vector search|vektor qidiruv/gi,
    visuals: [
      { component: "VisualDiagram", preset: "embedding", reason: "Shows the way from text to numbers" },
      { component: "Visual3D", preset: "vector-search", reason: "Closeness in meaning becomes an angle the reader can see" },
    ],
  },
  {
    concept: "Neural networks", words: /neural network|neyron tarmoq|backpropagation/gi,
    visuals: [
      { component: "VisualDiagram", preset: "neural-network", reason: "Shows the training loop" },
      { component: "Visual3D", preset: "neural-network", reason: "The reader changes the input and watches the signal" },
    ],
  },
  {
    concept: "HTTP", words: /\bHTTPS?\b|\bDNS\b/g,
    visuals: [
      { component: "VisualFlow", preset: "request-lifecycle", reason: "Shows every stop of a request" },
      { component: "VisualTimeline", preset: "http-request", reason: "Shows the order of the stages" },
    ],
  },
  {
    concept: "Microservices", words: /microservice|mikroservis/gi,
    visuals: [
      { component: "VisualFlow", preset: "microservices", reason: "Separates urgent work from queued work" },
      { component: "VisualComparison", preset: "Monolith / Microservices", reason: "Shows the price of splitting" },
    ],
  },
  { concept: "SQL and NoSQL", words: /\bNoSQL\b/gi, visuals: [{ component: "VisualComparison", preset: "SQL / NoSQL", reason: "Ties the choice to a situation" }] },
  { concept: "CPU and GPU", words: /\bGPU\b/g, visuals: [{ component: "VisualComparison", preset: "CPU / GPU", reason: "Shows which work suits which processor" }] },
  { concept: "GraphQL", words: /\bGraphQL\b/gi, visuals: [{ component: "VisualComparison", preset: "REST / GraphQL", reason: "Shows who decides the shape of a response" }] },
];

/** A subject has to come up this often; a passing mention does not deserve a visual. */
const MIN_MENTIONS = 3;

export function planByRules(title: string, body: string): Proposal {
  const headings = [...body.matchAll(/^##+\s+(.+)$/gm)].map((it) => it[1].trim());
  const prose = body.replace(/^```[\s\S]*?^```/gm, "");
  const found = RULES.map((rule) => ({ rule, mentions: `${title}\n${prose}`.match(rule.words)?.length ?? 0 }))
    .filter(({ mentions }) => mentions >= MIN_MENTIONS)
    .sort((a, b) => b.mentions - a.mentions);
  const sections = (words: RegExp) => headings.find((it) => it.match(words)) ?? "";
  const visuals: Visual[] = found.flatMap(({ rule }) =>
    rule.visuals.map((it) => ({ ...it, section: sections(rule.words), storyboard: [], imagePrompt: null })),
  );
  if (!visuals.some((it) => it.component === "VisualHero")) {
    visuals.unshift({
      component: "VisualHero", preset: null, section: "", reason: "The cover sets the subject before the first line", storyboard: [],
      imagePrompt: `Cinematic 3D render that explains "${title}". Deep navy background #050816, cyan #00D9FF light for data in motion, purple #7657FF for models, one clear subject on the right, empty dark space on the left for a title, no text, 3840x2160.`,
    });
  }
  return {
    concepts: found.length ? found.map(({ rule }) => rule.concept) : [title],
    objectives: headings.length ? headings : [title],
    visuals,
  };
}
