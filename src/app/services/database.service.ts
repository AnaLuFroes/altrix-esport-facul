import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';

const DB_NAME = 'altrix';

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private sqlite = new SQLiteConnection(CapacitorSQLite);
  private db!: SQLiteDBConnection;
  private isWeb = Capacitor.getPlatform() === 'web';

  readonly ready: Promise<void>;

  constructor() {
    this.ready = this.iniciar();
  }

  private async iniciar(): Promise<void> {
    if (this.isWeb) {
      await this.sqlite.initWebStore();
    }

    const conexaoExiste = (await this.sqlite.isConnection(DB_NAME, false)).result;
    this.db = conexaoExiste
      ? await this.sqlite.retrieveConnection(DB_NAME, false)
      : await this.sqlite.createConnection(DB_NAME, false, 'no-encryption', 1, false);

    await this.db.open();
    await this.criarTabelas();
  }

  private async criarTabelas(): Promise<void> {
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha_hash TEXT NOT NULL,
        avatar_base64 TEXT,
        criado_em TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS metas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        titulo TEXT NOT NULL,
        descricao TEXT,
        valor_alvo REAL NOT NULL,
        valor_atual REAL DEFAULT 0,
        unidade TEXT NOT NULL,
        concluida INTEGER DEFAULT 0,
        criado_em TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS desafios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        titulo TEXT NOT NULL,
        descricao TEXT,
        dias_alvo INTEGER NOT NULL,
        dias_completos INTEGER DEFAULT 0,
        ativo INTEGER DEFAULT 1,
        criado_em TEXT NOT NULL
      );
    `);
    await this.persistir();
  }

  /** SELECT — retorna as linhas encontradas. */
  async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    await this.ready;
    const res = await this.db.query(sql, params);
    return (res.values as T[]) ?? [];
  }

  /** INSERT / UPDATE / DELETE — retorna o id gerado (quando houver) e linhas afetadas. */
  async run(sql: string, params: any[] = []): Promise<{ changes: number; lastId?: number }> {
    await this.ready;
    const res = await this.db.run(sql, params);
    await this.persistir();
    return { changes: res.changes?.changes ?? 0, lastId: res.changes?.lastId };
  }

  private async persistir(): Promise<void> {
    if (this.isWeb) {
      await this.sqlite.saveToStore(DB_NAME);
    }
  }
}
