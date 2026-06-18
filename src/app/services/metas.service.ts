import { Injectable } from '@angular/core';
import { DatabaseService } from './database.service';

export interface Meta {
  id?: number;
  usuario_id: number;
  titulo: string;
  descricao?: string;
  valor_alvo: number;
  valor_atual?: number;
  unidade: 'km' | 'min' | 'treinos' | 'kg';
  concluida?: number;
  criado_em: string;
}

@Injectable({ providedIn: 'root' })
export class MetasService {
  constructor(private db: DatabaseService) {}

  async criar(meta: Meta): Promise<void> {
    await this.db.run(
      `INSERT INTO metas (usuario_id, titulo, descricao, valor_alvo, valor_atual, unidade, concluida, criado_em)
       VALUES (?, ?, ?, ?, 0, ?, 0, ?)`,
      [meta.usuario_id, meta.titulo, meta.descricao ?? '', meta.valor_alvo, meta.unidade, meta.criado_em]
    );
  }

  async listar(usuarioId: number): Promise<Meta[]> {
    return this.db.query<Meta>('SELECT * FROM metas WHERE usuario_id = ? ORDER BY id DESC', [usuarioId]);
  }

  async atualizarProgresso(id: number, valor: number): Promise<void> {
    const [meta] = await this.db.query<Meta>('SELECT * FROM metas WHERE id = ?', [id]);
    if (!meta) return;
    const concluida = valor >= meta.valor_alvo ? 1 : 0;
    await this.db.run('UPDATE metas SET valor_atual = ?, concluida = ? WHERE id = ?', [valor, concluida, id]);
  }

  async deletar(id: number): Promise<void> {
    await this.db.run('DELETE FROM metas WHERE id = ?', [id]);
  }

  async getEstatisticas(usuarioId: number): Promise<{ treinos: number; horas: number; concluidadas: number }> {
    const metas = await this.listar(usuarioId);
    const treinos = metas.filter(m => m.unidade === 'treinos').reduce((s, m) => s + (m.valor_atual || 0), 0);
    const minutos = metas.filter(m => m.unidade === 'min').reduce((s, m) => s + (m.valor_atual || 0), 0);
    const concluidadas = metas.filter(m => m.concluida === 1).length;
    return { treinos, horas: Math.round((minutos / 60) * 10) / 10, concluidadas };
  }
}
