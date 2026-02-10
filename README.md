# Mini Arcade + AI Image Lab

This project now includes:
- Mini Arcade (`Snake`, `Breakout`, `Tetris`)
- AI Image Lab that:
1. Uses ChatGPT to recommend what image to create for your goal.
2. Generates that image via OpenAI image generation (set model via env, including Sora-capable image model if your account supports it).

## Run

```bash
cd "/Users/luisbatista/Documents/New project"
export OPENAI_API_KEY=""
npm run dev
```
Open `http://localhost:5173`.

## Model config (token-aware)

```bash
export OPENAI_CHAT_MODEL="gpt-5-mini"
export OPENAI_IMAGE_MODEL="gpt-image-1"
```

If your account has Sora image generation support, set:

```bash
export OPENAI_IMAGE_MODEL="sora-2"
```

## Token minimization choices

- Suggestion step uses one short JSON response (`max_output_tokens: 200`).
- Generation step sends only the final chosen prompt (not full chat history).
- UI keeps a single latest suggestion and reuses it.

## Tests

```bash
npm test
```
