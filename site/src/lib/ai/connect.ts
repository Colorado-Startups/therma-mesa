export const SERVER = "therma-mesa";

export interface AiClient {
  id: string;
  name: string;
  effort: string;
  command?: string;
  configPath?: string;
  configJson?: string;
  steps?: string[];
  note: string;
  docsUrl: string;
}

const json = (value: unknown) => JSON.stringify(value, null, 2);

export function aiClients(site: URL | string = "https://thermamesa.co"): AiClient[] {
  const mcp = new URL("/mcp", site).href;
  return [
    {
      id: "claude",
      name: "Claude (Web and Desktop)",
      effort: "A few steps",
      steps: [
        "Customize > Connectors > + Add > Add custom connector",
        `Name it Therma Mesa and paste ${mcp}`,
        "Authentication: No sign in > Add",
      ],
      note: "Custom connectors set up on claude.ai sync to Claude Desktop.",
      docsUrl: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp",
    },
    {
      id: "claude-code",
      name: "Claude Code",
      effort: "One command",
      command: `claude mcp add --transport http ${SERVER} ${mcp}`,
      note: "Adds the keyless Streamable HTTP server to Claude Code.",
      docsUrl: "https://code.claude.com/docs/en/mcp",
    },
    {
      id: "antigravity",
      name: "Antigravity",
      effort: "One command or config",
      command: `agy mcp add --type http ${SERVER} ${mcp}`,
      configPath: "~/.gemini/config/mcp_config.json",
      configJson: json({
        mcpServers: {
          [SERVER]: {
            serverUrl: mcp,
          },
        },
      }),
      note: "Antigravity reads serverUrl from ~/.gemini/config/mcp_config.json or accepts agy mcp add.",
      docsUrl: "https://thermamesa.co/.well-known/mcp/server-card.json",
    },
    {
      id: "opencode",
      name: "OpenCode",
      effort: "One command or config",
      command: `opencode mcp add ${SERVER} --url ${mcp}`,
      configPath: "opencode.json",
      configJson: json({
        mcp: {
          servers: {
            [SERVER]: {
              type: "remote",
              url: mcp,
            },
          },
        },
      }),
      note: "Works in OpenCode with frontier or open-weight models.",
      docsUrl: "https://opencode.ai/docs/mcp-servers",
    },
    {
      id: "devin",
      name: "Devin Desktop",
      effort: "One command or config",
      command: `devin mcp add -s user ${SERVER} ${mcp}`,
      configPath: "~/.config/devin/mcp_config.json",
      configJson: json({
        mcpServers: {
          [SERVER]: {
            url: mcp,
            transport: "http",
          },
        },
      }),
      note: "Works in Devin Desktop and Devin CLI.",
      docsUrl: "https://docs.devin.ai",
    },
    {
      id: "zed",
      name: "Zed Desktop",
      effort: "A few steps or config",
      steps: [
        "Open Settings > AI > MCP Servers",
        "Click Add Server > Add Remote Server",
        `Name it ${SERVER} and paste ${mcp}`,
      ],
      configPath: "~/.config/zed/settings.json",
      configJson: json({
        context_servers: {
          [SERVER]: {
            url: mcp,
          },
        },
      }),
      note: "Zed stores remote MCP servers under context_servers in settings.json.",
      docsUrl: "https://zed.dev/docs/ai/mcp",
    },
    {
      id: "gemini",
      name: "Gemini CLI and Desktop",
      effort: "One command or config",
      command: `gemini mcp add -t http ${SERVER} ${mcp}`,
      configPath: "~/.gemini/settings.json",
      configJson: json({
        mcpServers: {
          [SERVER]: {
            httpUrl: mcp,
          },
        },
      }),
      note: "Gemini CLI uses httpUrl in ~/.gemini/settings.json.",
      docsUrl: "https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md",
    },
  ];
}

export function snippets(site: URL | string = "https://thermamesa.co") {
  const at = (path: string) => new URL(path, site).href;
  return {
    site: at("/"),
    llms: at("/llms.txt"),
    mcp: at("/mcp"),
    serverCard: at("/.well-known/mcp/server-card.json"),
    aiCatalog: at("/.well-known/ai-catalog.json"),
    apiCatalog: at("/.well-known/api-catalog"),
    dataIndex: at("/data/index.json"),
    clients: aiClients(site),
  };
}

export const SAMPLE_ASKS = [
  "What is Therma Mesa's current footprint, rank, and 4-way startup count?",
  "Tell me about the Florida Mesa Enhanced Geothermal Project and Pagosa Springs Geothermal Heating District.",
  "Which startups and accelerators operate in Durango and Pagosa Springs?",
  "Compare Therma Mesa with Colorado's other five startup regions.",
  "List the primary sources behind the Therma Mesa anchors.",
] as const;
