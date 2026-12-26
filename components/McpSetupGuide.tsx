import { claudeConnectorInstallUrl } from "@/lib/assistant/externalLinks";

export function McpSetupGuide({ mcpUrl }: { mcpUrl: string }) {
  const claudeUrl = claudeConnectorInstallUrl(mcpUrl);
  return (
    <section className="mt-6 grid gap-8" aria-label="Installer BUILD dans ton assistant">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.12em] text-[var(--menthe)]">Claude</p>
        <h3 className="mt-2 text-lg font-semibold text-[var(--t1)]">Ajouter BUILD</h3>
        <p className="mt-2 max-w-prose text-sm leading-6 text-[var(--t2)]">Ouvre l'installation officielle, vérifie l'adresse du connecteur, puis autorise la connexion.</p>
        <a className="btn btn--p mt-4 inline-flex min-h-11 items-center" href={claudeUrl} target="_blank" rel="noreferrer">Ajouter le connecteur BUILD</a>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.12em] text-[var(--menthe)]">ChatGPT</p>
        <h3 className="mt-2 text-lg font-semibold text-[var(--t1)]">Suivre le guide OpenAI</h3>
        <p className="mt-2 max-w-prose text-sm leading-6 text-[var(--t2)]">La connexion MCP personnalisée est réservée aux comptes Business ou Enterprise/Edu, selon les rôles et autorisations de l'espace. Sinon, ouvre ChatGPT avec ta question, sans connecter BUILD.</p>
        <a className="ui3-text-link mt-3" href="https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt" target="_blank" rel="noreferrer">Ouvrir le guide officiel ChatGPT</a>
      </div>
      <details className="max-w-prose text-sm text-[var(--t2)]">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium text-[var(--t1)]">Adresse du connecteur</summary>
        <code className="mt-2 block break-all rounded-xl bg-[var(--nuit)] p-3 text-xs text-[var(--menthe)]">{mcpUrl}</code>
      </details>
      <p className="max-w-prose text-xs leading-5 text-[var(--t2)]">BUILD ne reçoit que des demandes de lecture. Le serveur vérifie ton niveau d'accès avant de renvoyer un contenu.</p>
    </section>
  );
}
