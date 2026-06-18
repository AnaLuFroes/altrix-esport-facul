import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { MetasService } from '../services/metas.service';
import { DesafiosService } from '../services/desafios.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  nomeUsuario = '';
  treinosTotais = 0;
  horasTotais = 0;
  metasConcluidas = 0;

  constructor(
    private authSrv: AuthService,
    private metasSrv: MetasService,
    private desafiosSrv: DesafiosService,
  ) {}

  async ngOnInit() {
    await this.carregar();
  }

  async ionViewWillEnter() {
    await this.carregar();
  }

  async carregar() {
    await this.authSrv.ready;
    const u = this.authSrv.getUsuarioLogadoValue();
    if (u) {
      this.nomeUsuario = u.nome;
      const est = await this.metasSrv.getEstatisticas(u.id);
      const estDesafios = await this.desafiosSrv.getEstatisticas(u.id);
      this.treinosTotais = est.treinos + estDesafios.diasRegistrados;
      this.horasTotais = est.horas;
      this.metasConcluidas = est.concluidadas + estDesafios.concluidos;
    }
  }
}
