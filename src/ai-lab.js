const input = document.getElementById("idea-input");
const suggestBtn = document.getElementById("suggest-idea");
const generateBtn = document.getElementById("generate-image");
const result = document.getElementById("idea-result");
const image = document.getElementById("generated-image");

let lastSuggestion = null;

function setResult(text) {
  result.textContent = text;
}

suggestBtn?.addEventListener("click", async () => {
  const goal = input.value.trim();
  if (!goal) {
    setResult("Enter a goal first.");
    return;
  }

  suggestBtn.disabled = true;
  setResult("Asking ChatGPT for the best image concept...");

  try {
    const response = await fetch("/api/suggest-image-use", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal }),
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    lastSuggestion = await response.json();
    setResult(`Use-case: ${lastSuggestion.useCase} | Prompt: ${lastSuggestion.prompt}`);
    input.value = lastSuggestion.prompt;
  } catch (error) {
    setResult(`Suggestion failed: ${error.message}`);
  } finally {
    suggestBtn.disabled = false;
  }
});

generateBtn?.addEventListener("click", async () => {
  const prompt = input.value.trim();
  if (!prompt) {
    setResult("Enter or generate a prompt first.");
    return;
  }

  generateBtn.disabled = true;
  setResult("Generating image...");

  try {
    const response = await fetch("/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, useCase: lastSuggestion?.useCase || "general" }),
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const data = await response.json();
    image.src = data.dataUrl;
    image.style.display = "block";
    setResult(`Generated with model ${data.model}.`);
  } catch (error) {
    setResult(`Generation failed: ${error.message}`);
  } finally {
    generateBtn.disabled = false;
  }
});
