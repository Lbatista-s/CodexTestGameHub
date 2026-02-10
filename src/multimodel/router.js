const DEFAULT_MODELS = {
  triage: "gpt-5-nano",
  worker: "gpt-5-mini",
  deep: "gpt-5",
  summarizer: "gpt-5-nano",
};

const DEFAULT_BUDGETS = {
  triage: 700,
  worker: 2200,
  deep: 4200,
  summarizer: 500,
};

export function estimateTokens(text) {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

export function compactContext(messages, maxChars = 2400) {
  if (!Array.isArray(messages) || messages.length === 0) return [];

  const normalized = messages.map((m) => ({
    role: m.role || "user",
    content: String(m.content || ""),
  }));

  const latest = normalized.slice(-4);
  let joined = latest.map((m) => `${m.role}: ${m.content}`).join("\n");

  if (joined.length <= maxChars) return latest;

  const head = joined.slice(0, Math.floor(maxChars * 0.6));
  const tail = joined.slice(-Math.floor(maxChars * 0.3));
  const summary = [
    "system: Context compacted to reduce token usage.",
    `system: Earlier details omitted (${joined.length - (head.length + tail.length)} chars).`,
    `system: ${head} ... ${tail}`,
  ].join("\n");

  return [{ role: "system", content: summary }];
}

export function choosePlan({ task, messages = [], strictBudget = 6000, risk = "medium" }) {
  const context = compactContext(messages);
  const promptTokens = estimateTokens(task) + estimateTokens(context.map((m) => m.content).join("\n"));

  const isSimple = promptTokens < 1200 && risk === "low";
  const useDeep = !isSimple && (risk === "high" || promptTokens > 2600);

  const steps = [
    { stage: "triage", model: DEFAULT_MODELS.triage, max_output_tokens: DEFAULT_BUDGETS.triage },
    {
      stage: useDeep ? "deep" : "worker",
      model: useDeep ? DEFAULT_MODELS.deep : DEFAULT_MODELS.worker,
      max_output_tokens: useDeep ? DEFAULT_BUDGETS.deep : DEFAULT_BUDGETS.worker,
    },
    { stage: "summarizer", model: DEFAULT_MODELS.summarizer, max_output_tokens: DEFAULT_BUDGETS.summarizer },
  ];

  const total = promptTokens + steps.reduce((sum, s) => sum + s.max_output_tokens, 0);
  const adjusted = total > strictBudget
    ? steps.map((s) => ({ ...s, max_output_tokens: Math.max(200, Math.floor(s.max_output_tokens * 0.7)) }))
    : steps;

  return {
    prompt_tokens_estimate: promptTokens,
    strict_budget: strictBudget,
    estimated_total_tokens: promptTokens + adjusted.reduce((sum, s) => sum + s.max_output_tokens, 0),
    context,
    steps: adjusted,
  };
}
