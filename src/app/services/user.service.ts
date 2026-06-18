import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';

export interface Usuario {
  id?: number;
  nome: string;
  email: string;
  avatar_base64?: string;
  criado_em: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private authSrv: AuthService) {}

  async getUsuario(): Promise<Usuario | null> {
    const u = this.authSrv.getUsuarioLogadoValue();
    if (!u) return null;
    return { id: u.id, nome: u.nome, email: u.email, avatar_base64: u.avatar_base64, criado_em: u.criado_em };
  }

  async atualizarPerfil(nome: string, email: string): Promise<void> {
    await this.authSrv.atualizarPerfilNome(nome, email);
  }

  async atualizarAvatar(base64: string): Promise<void> {
    await this.authSrv.atualizarAvatarBase64(base64);
  }
}
