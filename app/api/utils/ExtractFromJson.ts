function extractJsonFromText(text: string): AIJsonResponse {
  const cleaned = text.trim();

  if (!cleaned) {
    return { tables: [] };
  }

  const fencedMatch = cleaned.match(/```json\s*([\s\S]*?)\s*```/i);
  let rawJson = fencedMatch ? fencedMatch[1].trim() : cleaned;

  try {
    return JSON.parse(rawJson);
  } catch (error) {
    console.warn('JSON parse failed, trying repair...');

    // repair missing closing braces
    const openBraces = (rawJson.match(/{/g) || []).length;
    const closeBraces = (rawJson.match(/}/g) || []).length;

    const openBrackets = (rawJson.match(/\[/g) || []).length;
    const closeBrackets = (rawJson.match(/]/g) || []).length;

    rawJson =
      rawJson +
      '}'.repeat(Math.max(0, openBraces - closeBraces)) +
      ']'.repeat(Math.max(0, openBrackets - closeBrackets));

    try {
      return JSON.parse(rawJson);
    } catch {
      console.error('AI raw output is not valid JSON:', cleaned);

      return { tables: [] };
    }
  }
}