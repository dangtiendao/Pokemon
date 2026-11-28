import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import { WebSocketServer } from 'ws';
import { BattleService } from './battleService';
import { GameDatabase } from './db';
import { EconomyService } from './economyService';
import { QuestService } from './questService';
import { registerRoutes } from './routes';
import { WorldServer } from './worldServer';

export * from './battleService';
export * from './db';
export * from './economyService';
export * from './errors';
export * from './questService';
export * from './worldServer';

export interface CreateAppServerOptions {
  port?: number;
  host?: string;
  dbPath?: string;
  clockIntervalMs?: number;
}

export interface ServerAddressInfo {
  host: string;
  port: number;
  httpUrl: string;
  wsUrl: string;
}

export interface AppServerHandle {
  app: FastifyInstance;
  wss: WebSocketServer;
  db: GameDatabase;
  questService: QuestService;
  battleService: BattleService;
  economyService: EconomyService;
  worldServer: WorldServer;
  start: () => Promise<ServerAddressInfo>;
  stop: () => Promise<void>;
  address: () => ServerAddressInfo | null;
}

export function createAppServer(opts: CreateAppServerOptions = {}): AppServerHandle {
  const port = opts.port ?? Number(process.env.PORT ?? 3001);
  const host = opts.host ?? process.env.HOST ?? '0.0.0.0';
  const dbPath = opts.dbPath ?? ':memory:';
  const clockIntervalMs = opts.clockIntervalMs ?? 15_000;

  const app = Fastify({ logger: false });
  app.register(cors, { origin: true });

  const db = new GameDatabase(dbPath);
  const questService = new QuestService(db);
  const battleService = new BattleService(db, questService);
  const economyService = new EconomyService(db, questService, battleService);

  const wss = new WebSocketServer({ server: app.server, path: '/ws' });
  const worldServer = new WorldServer(wss, db, questService, battleService, economyService);

  registerRoutes(app, {
    db,
    questService,
    battleService,
    economyService,
    worldServer,
  });

  let boundAddress: ServerAddressInfo | null = null;

  const start = async (): Promise<ServerAddressInfo> => {
    await app.listen({ port, host });
    const rawAddr = app.server.address();
    const resolvedPort =
      rawAddr && typeof rawAddr === 'object' ? rawAddr.port : port;
    const displayHost = host === '0.0.0.0' || host === '::' ? '127.0.0.1' : host;
    boundAddress = {
      host: displayHost,
      port: resolvedPort,
      httpUrl: `http://${displayHost}:${resolvedPort}`,
      wsUrl: `ws://${displayHost}:${resolvedPort}/ws`,
    };
    worldServer.startClockTicker(clockIntervalMs);
    return boundAddress;
  };

  const stop = async (): Promise<void> => {
    worldServer.stop();
    await new Promise<void>((resolve) => {
      wss.close(() => resolve());
    });
    await app.close();
    db.close();
    boundAddress = null;
  };

  const address = (): ServerAddressInfo | null => boundAddress;

  return {
    app,
    wss,
    db,
    questService,
    battleService,
    economyService,
    worldServer,
    start,
    stop,
    address,
  };
}

// Run standalone server when invoked directly (e.g., `tsx src/index.ts`)
const isDirectExecution =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const defaultDbPath = path.resolve(currentDir, '../data/pokemon_mmo.sqlite');
  const server = createAppServer({
    port: Number(process.env.PORT ?? 3001),
    host: process.env.HOST ?? '0.0.0.0',
    dbPath: process.env.DB_PATH ?? defaultDbPath,
  });

  server
    .start()
    .then((info) => {
      console.log(
        `[Pokemon MMO Server] Listening on ${info.httpUrl} | WebSocket: ${info.wsUrl} | SQLite: ${process.env.DB_PATH ?? defaultDbPath}`,
      );
    })
    .catch((err) => {
      console.error('[Pokemon MMO Server] Failed to start:', err);
      process.exit(1);
    });
}
