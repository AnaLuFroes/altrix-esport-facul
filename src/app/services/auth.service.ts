import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { DatabaseService } from './database.service';

export interface UsuarioLogado {
  id: number;
  nome: string;
  email: string;
  avatar_base64?: string;
  criado_em: string;
}

interface UsuarioRow {
  id: number;
  nome: string;
  email: string;
  senha_hash: string;
  avatar_base64: string;
  criado_em: string;
}

const SESSION_KEY = 'altrix_sessao_usuario_id';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private usuarioLogadoSubj = new BehaviorSubject<UsuarioLogado | null>(null);

  /** Resolve quando o seed inicial e a restauração de sessão terminarem. */
  readonly ready: Promise<void>;

  constructor(private db: DatabaseService) {
    this.ready = this.seed().then(() => this.restaurarSessao());
  }

  private async seed(): Promise<void> {
    const [{ total }] = await this.db.query<{ total: number }>('SELECT COUNT(*) as total FROM usuarios');
    if (!total) {
      await this.db.run(
        'INSERT INTO usuarios (nome, email, senha_hash, avatar_base64, criado_em) VALUES (?, ?, ?, ?, ?)',
        ['Atleta Altrix', 'atleta@altrix.com.br', btoa('altrix123'), '', this.dataFormatada()]
      );
    }
  }

  private async restaurarSessao(): Promise<void> {
    const id = Number(localStorage.getItem(SESSION_KEY));
    if (!id) return;
    const [row] = await this.db.query<UsuarioRow>('SELECT * FROM usuarios WHERE id = ?', [id]);
    if (row) this.usuarioLogadoSubj.next(this.paraUsuarioLogado(row));
  }

  private paraUsuarioLogado(row: UsuarioRow): UsuarioLogado {
    return { id: row.id, nome: row.nome, email: row.email, avatar_base64: row.avatar_base64, criado_em: row.criado_em };
  }

  private dataFormatada(): string {
    return new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }

  async cadastrar(nome: string, email: string, senhaPlana: string): Promise<void> {
    const existentes = await this.db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existentes.length > 0) {
      throw new Error('E-mail já cadastrado');
    }
    await this.db.run(
      'INSERT INTO usuarios (nome, email, senha_hash, avatar_base64, criado_em) VALUES (?, ?, ?, ?, ?)',
      [nome, email, btoa(senhaPlana), '', this.dataFormatada()]
    );
  }

  async login(email: string, senhaPlana: string): Promise<boolean> {
    const [row] = await this.db.query<UsuarioRow>(
      'SELECT * FROM usuarios WHERE email = ? AND senha_hash = ?',
      [email, btoa(senhaPlana)]
    );
    if (!row) return false;

    const logado = this.paraUsuarioLogado(row);
    this.usuarioLogadoSubj.next(logado);
    localStorage.setItem(SESSION_KEY, String(logado.id));
    return true;
  }

  async atualizarSenha(email: string, novaSenhaPlana: string): Promise<boolean> {
    const existentes = await this.db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existentes.length === 0) return false;
    await this.db.run('UPDATE usuarios SET senha_hash = ? WHERE email = ?', [btoa(novaSenhaPlana), email]);
    return true;
  }

  async atualizarPerfilNome(nome: string, email: string): Promise<void> {
    const u = this.usuarioLogadoSubj.value;
    if (!u) return;
    await this.db.run('UPDATE usuarios SET nome = ?, email = ? WHERE id = ?', [nome, email, u.id]);
    const atualizado = { ...u, nome, email };
    this.usuarioLogadoSubj.next(atualizado);
  }

  async atualizarAvatarBase64(base64: string): Promise<void> {
    const u = this.usuarioLogadoSubj.value;
    if (!u) return;
    await this.db.run('UPDATE usuarios SET avatar_base64 = ? WHERE id = ?', [base64, u.id]);
    const atualizado = { ...u, avatar_base64: base64 };
    this.usuarioLogadoSubj.next(atualizado);
  }

  getUsuarioLogado(): Observable<UsuarioLogado | null> {
    return this.usuarioLogadoSubj.asObservable();
  }

  getUsuarioLogadoValue(): UsuarioLogado | null {
    return this.usuarioLogadoSubj.value;
  }

  logout(): void {
    this.usuarioLogadoSubj.next(null);
    localStorage.removeItem(SESSION_KEY);
  }
}
