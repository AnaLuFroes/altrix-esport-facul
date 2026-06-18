import { Injectable } from '@angular/core';
import { DatabaseService } from './database.service';

export interface Desafio {
  id?: number;
  usuario_id: number;
  titulo: string;
  descricao?: string;
  dias_alvo: number;
  dias_completos?: number;
  ativo?: number;
  criado_em: string;
}

@Injectable({ providedIn: 'root' })
export class DesafiosService {
  constructor(private db: DatabaseService) {}

  async criar(desafio: Desafio): Promise<void> {
    await this.db.run(
      `INSERT INTO desafios (usuario_id, titulo, descricao, dias_alvo, dias_completos, ativo, criado_em)
       VALUES (?, ?, ?, ?, 0, 1, ?)`,
      [desafio.usuario_id, desafio.titulo, desafio.descricao ?? '', desafio.dias_alvo, desafio.criado_em]
    );
  }

  async listar(usuarioId: number): Promise<Desafio[]> {
    return this.db.query<Desafio>('SELECT * FROM desafios WHERE usuario_id = ? ORDER BY id DESC', [usuarioId]);
  }

  async registrarDia(id: number): Promise<void> {
    await this.db.run('UPDATE desafios SET dias_completos = dias_completos + 1 WHERE id = ?', [id]);
  }

  async encerrar(id: number): Promise<void> {
    await this.db.run('UPDATE desafios SET ativo = 0 WHERE id = ?', [id]);
  }

  async deletar(id: number): Promise<void> {
    await this.db.run('DELETE FROM desafios WHERE id = ?', [id]);
  }

  async getEstatisticas(usuarioId: number): Promise<{ diasRegistrados: number; concluidos: number }> {
    const lista = await this.listar(usuarioId);
    const diasRegistrados = lista.reduce((s, d) => s + (d.dias_completos || 0), 0);
    const concluidos = lista.filter(d => (d.dias_completos || 0) >= d.dias_alvo).length;
    return { diasRegistrados, concluidos };
  }
}
