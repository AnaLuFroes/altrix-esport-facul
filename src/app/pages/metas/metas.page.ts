import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { MetasService, Meta } from '../../services/metas.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-metas',
  templateUrl: './metas.page.html',
  styleUrls: ['./metas.page.scss'],
  standalone: false,
})
export class MetasPage implements OnInit {
  metas: Meta[] = [];

  get usuarioId(): number {
    return this.authSrv.getUsuarioLogadoValue()?.id || 1;
  }

  showForm = false;
  novoTitulo = '';
  novaDescricao = '';
  novoValorAlvo: number = 0;
  novaUnidade: 'km' | 'min' | 'treinos' | 'kg' = 'km';

  constructor(
    private metasSrv: MetasService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private authSrv: AuthService,
  ) {}

  async ngOnInit() {
    await this.carregarMetas();
  }

  async ionViewWillEnter() {
    await this.carregarMetas();
  }

  async carregarMetas() {
    await this.authSrv.ready;
    this.metas = await this.metasSrv.listar(this.usuarioId);
  }

  porcentagem(meta: Meta): number {
    if (!meta.valor_alvo) return 0;
    return Math.min(Math.round(((meta.valor_atual || 0) / meta.valor_alvo) * 100), 100);
  }

  unidadeIcone(unidade: Meta['unidade']): string {
    const icones: Record<Meta['unidade'], string> = {
      km: 'walk-outline',
      min: 'time-outline',
      treinos: 'barbell-outline',
      kg: 'scale-outline',
    };
    return icones[unidade] || 'flag-outline';
  }

  async abrirModalProgresso(meta: Meta) {
    const alert = await this.alertCtrl.create({
      header: 'Atualizar progresso',
      subHeader: meta.titulo,
      cssClass: 'altrix-alert',
      inputs: [{
        name: 'valor',
        type: 'number',
        placeholder: `Valor atual (${meta.unidade})`,
        value: String(meta.valor_atual || 0),
      }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            const v = parseFloat(data.valor);
            if (!isNaN(v)) {
              await this.metasSrv.atualizarProgresso(meta.id!, v);
              await this.carregarMetas();
              this.showToast('Progresso atualizado!');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async confirmarDelete(meta: Meta) {
    const alert = await this.alertCtrl.create({
      header: 'Excluir meta',
      message: `Tem certeza que deseja excluir "${meta.titulo}"?`,
      cssClass: 'altrix-alert',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: async () => {
            await this.metasSrv.deletar(meta.id!);
            await this.carregarMetas();
            this.showToast('Meta excluída');
          }
        }
      ]
    });
    await alert.present();
  }

  async salvarNovaMeta() {
    if (!this.novoTitulo.trim() || !this.novoValorAlvo) {
      this.showToast('Preencha título e valor alvo');
      return;
    }
    await this.metasSrv.criar({
      usuario_id: this.usuarioId,
      titulo: this.novoTitulo,
      descricao: this.novaDescricao,
      valor_alvo: this.novoValorAlvo,
      unidade: this.novaUnidade,
      criado_em: new Date().toISOString(),
    });
    this.showForm = false;
    this.novoTitulo = '';
    this.novaDescricao = '';
    this.novoValorAlvo = 0;
    await this.carregarMetas();
    this.showToast('Meta criada!');
  }

  private async showToast(msg: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 2000, position: 'bottom' });
    await t.present();
  }
}
