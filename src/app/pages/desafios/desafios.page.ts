import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { DesafiosService, Desafio } from '../../services/desafios.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-desafios',
  templateUrl: './desafios.page.html',
  styleUrls: ['./desafios.page.scss'],
  standalone: false,
})
export class DesafiosPage implements OnInit {
  ativos: Desafio[] = [];
  encerrados: Desafio[] = [];

  get usuarioId(): number {
    return this.authSrv.getUsuarioLogadoValue()?.id || 1;
  }

  showForm = false;
  novoTitulo = '';
  novaDescricao = '';
  novoDias = 30;

  circumference = 2 * Math.PI * 30;

  constructor(
    private desafiosSrv: DesafiosService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private authSrv: AuthService,
  ) {}

  async ngOnInit() {
    await this.carregar();
  }

  async ionViewWillEnter() {
    await this.carregar();
  }

  async carregar() {
    await this.authSrv.ready;
    const todos = await this.desafiosSrv.listar(this.usuarioId);
    this.ativos = todos.filter(d => d.ativo !== 0);
    this.encerrados = todos.filter(d => d.ativo === 0);
  }

  porcentagem(d: Desafio): number {
    if (!d.dias_alvo) return 0;
    return Math.min(Math.round(((d.dias_completos || 0) / d.dias_alvo) * 100), 100);
  }

  strokeDashoffset(d: Desafio): number {
    return this.circumference - (this.porcentagem(d) / 100) * this.circumference;
  }

  async registrarDia(desafio: Desafio) {
    await this.desafiosSrv.registrarDia(desafio.id!);
    await this.carregar();
    this.showToast('Dia registrado! 💪');
  }

  async encerrar(desafio: Desafio) {
    const alert = await this.alertCtrl.create({
      header: 'Encerrar desafio',
      message: `Deseja encerrar "${desafio.titulo}"?`,
      cssClass: 'altrix-alert',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Encerrar',
          role: 'destructive',
          handler: async () => {
            await this.desafiosSrv.encerrar(desafio.id!);
            await this.carregar();
            this.showToast('Desafio encerrado');
          }
        }
      ]
    });
    await alert.present();
  }

  async salvarNovoDesafio() {
    if (!this.novoTitulo.trim()) {
      this.showToast('Informe o título do desafio');
      return;
    }
    await this.desafiosSrv.criar({
      usuario_id: this.usuarioId,
      titulo: this.novoTitulo,
      descricao: this.novaDescricao,
      dias_alvo: this.novoDias,
      criado_em: new Date().toISOString(),
    });
    this.showForm = false;
    this.novoTitulo = '';
    this.novaDescricao = '';
    this.novoDias = 30;
    await this.carregar();
    this.showToast('Desafio criado!');
  }

  private async showToast(msg: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 2000, position: 'bottom' });
    await t.present();
  }
}
