const CLAUDE_HOME = "https://claude.ai/new";
export const CHATGPT_HOME = "https://chatgpt.com/";
export const CHATGPT_CONNECTOR_HELP = "https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt";

export function externalQuestionText(input: { question: string; chapterTitle?: string | null }): string {
  const chapter = input.chapterTitle?.trim();
  const reference = chapter ? `\n\nRéférence BUILD : ${chapter}` : "";
  return `${input.question.trim()}${reference}`;
}

export function claudePrefillUrl(input: { question: string; chapterTitle?: string | null }): string {
  const url = new URL(CLAUDE_HOME);
  url.searchParams.set("q", externalQuestionText(input));
  return url.toString();
}

export function claudeConnectorInstallUrl(mcpUrl: string): string {
  const url = new URL("https://claude.ai/customize/connectors");
  url.searchParams.set("modal", "add-custom-connector");
  url.searchParams.set("connectorName", "BUILD");
  url.searchParams.set("connectorUrl", mcpUrl);
  return url.toString();
}

export function chatgptPrefill(input: { question: string; chapterTitle?: string | null }): {
  url: string;
  prompt: string;
  promptNeedsCopy: true;
} {
  return { url: CHATGPT_HOME, prompt: externalQuestionText(input), promptNeedsCopy: true };
}
