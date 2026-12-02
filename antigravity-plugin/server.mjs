import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_URI = 'ui://pikachu-neon/app.html';
const DATA_DIR = process.env.PIKACHU_NEON_DATA_DIR || path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const HTML_PATH = process.env.PIKACHU_NEON_HTML || path.join(__dirname, 'app.html');

const DEFAULT_STATE = {
  pets: 0,
  voltLevel: 100,
  glowMode: 'volt-max',
  mood: 'happy',
  pomodoroMinutes: 25,
  completedSessions: 0,
  lastUpdated: new Date().toISOString(),
};

function readState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      return { ...DEFAULT_STATE, ...parsed };
    }
  } catch {
    // Fallback to default state on parse error
  }
  return { ...DEFAULT_STATE };
}

function writeState(partial) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const next = {
    ...readState(),
    ...partial,
    lastUpdated: new Date().toISOString(),
  };
  fs.writeFileSync(STATE_FILE, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

const server = new Server(
  { name: 'pikachu-neon', version: '1.0.0' },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: APP_URI,
      name: 'Pikachu Neon Companion',
      description: 'Cute Glowing Neon Yellow Pikachu interactive companion panel',
      mimeType: 'text/html;profile=mcp-app',
      _meta: {
        ui: {
          prefersBorder: false,
        },
      },
    },
  ],
}));

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  if (request.params.uri !== APP_URI) {
    throw new Error(`Unknown resource: ${request.params.uri}`);
  }
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  return {
    contents: [
      {
        uri: APP_URI,
        mimeType: 'text/html;profile=mcp-app',
        text: html,
        _meta: {
          ui: {
            prefersBorder: false,
          },
        },
      },
    ],
  };
});

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'open_pikachu_neon',
      title: 'Pikachu Neon',
      description: 'Open the glowing Neon Yellow Pikachu interactive companion panel.',
      inputSchema: {
        type: 'object',
        properties: {
          glowMode: {
            type: 'string',
            enum: ['volt-max', 'soft-glow', 'cyber-pulse'],
            description: 'Optional initial glow intensity mode',
          },
        },
      },
      _meta: {
        ui: {
          resourceUri: APP_URI,
        },
        'com.google.antigravity/ui': {
          entrypoints: [
            { type: 'aux_pane', title: 'Pikachu Neon' },
            { type: 'global', title: 'Pikachu Neon' },
          ],
        },
      },
    },
    {
      name: 'get_pikachu_state',
      title: 'Get Pikachu State',
      description: 'Read saved Pikachu Neon Companion state.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      _meta: {
        ui: {
          visibility: ['app'],
        },
      },
    },
    {
      name: 'save_pikachu_state',
      title: 'Save Pikachu State',
      description: 'Persist Pikachu Neon Companion pet count, glow mode, and focus stats.',
      inputSchema: {
        type: 'object',
        properties: {
          pets: { type: 'number' },
          voltLevel: { type: 'number' },
          glowMode: { type: 'string', enum: ['volt-max', 'soft-glow', 'cyber-pulse'] },
          mood: { type: 'string' },
          pomodoroMinutes: { type: 'number' },
          completedSessions: { type: 'number' },
        },
      },
      _meta: {
        ui: {
          visibility: ['app'],
        },
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  if (name === 'open_pikachu_neon') {
    const current = args?.glowMode
      ? writeState({ glowMode: String(args.glowMode) })
      : readState();

    return {
      content: [
        {
          type: 'text',
          text: `⚡ Pikachu Neon Companion opened! (Glow mode: ${current.glowMode}, Pets: ${current.pets}, Sessions: ${current.completedSessions})`,
        },
      ],
      structuredContent: current,
    };
  }

  if (name === 'get_pikachu_state') {
    const current = readState();
    return {
      content: [{ type: 'text', text: JSON.stringify(current) }],
      structuredContent: current,
    };
  }

  if (name === 'save_pikachu_state') {
    const patch = {};
    if (typeof args.pets === 'number') patch.pets = args.pets;
    if (typeof args.voltLevel === 'number') patch.voltLevel = args.voltLevel;
    if (typeof args.glowMode === 'string') patch.glowMode = args.glowMode;
    if (typeof args.mood === 'string') patch.mood = args.mood;
    if (typeof args.pomodoroMinutes === 'number') patch.pomodoroMinutes = args.pomodoroMinutes;
    if (typeof args.completedSessions === 'number') patch.completedSessions = args.completedSessions;

    const updated = writeState(patch);
    return {
      content: [{ type: 'text', text: JSON.stringify(updated) }],
      structuredContent: updated,
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('[pikachu-neon] Fatal error:', err);
  process.exit(1);
});
