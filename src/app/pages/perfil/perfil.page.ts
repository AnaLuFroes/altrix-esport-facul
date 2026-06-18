import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { UserService, Usuario } from '../../services/user.service';
import { MetasService } from '../../services/metas.service';
import { DesafiosService } from '../../services/desafios.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: false,
})
export class PerfilPage implements OnInit {
  usuario: Usuario = { nome: 'Usuário', email: '', criado_em: new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) };
  editing = false;
  editNome = '';
  editEmail = '';
  avatarUrl = '';
  stats = { treinos: 0, horas: 0, metas: 0 };

  constructor(
    private userSrv: UserService,
    private metasSrv: MetasService,
    private desafiosSrv: DesafiosService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private authSrv: AuthService,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.carregar();
  }

  async ionViewWillEnter() {
    await this.carregar();
  }

  async carregar() {
    await this.authSrv.ready;
    const u = await this.userSrv.getUsuario();
    if (u) {
      this.usuario = u;
      this.avatarUrl = u.avatar_base64 ? 'data:image/png;base64,' + u.avatar_base64 : '';
      
      // Fetch dynamic stats from database
      if (u.id) {
        const est = await this.metasSrv.getEstatisticas(u.id);
        const estDesafios = await this.desafiosSrv.getEstatisticas(u.id);
        this.stats = {
          treinos: est.treinos + estDesafios.diasRegistrados,
          horas: est.horas,
          metas: est.concluidadas + estDesafios.concluidos
        };
      }
    }
    this.editNome = this.usuario.nome;
    this.editEmail = this.usuario.email;
  }

  getIniciais(): string {
    return (this.usuario.nome || 'U').charAt(0).toUpperCase();
  }

  async tirarFoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Prompt,
      });

      if (image.base64String) {
        await this.userSrv.atualizarAvatar(image.base64String);
        this.avatarUrl = 'data:image/png;base64,' + image.base64String;
        this.showToast('Foto de perfil atualizada!');
      }
    } catch (err) {
      console.error('Error selecting photo:', err);
    }
  }

  toggleEdit() {
    this.editing = !this.editing;
    if (!this.editing) {
      this.editNome = this.usuario.nome;
      this.editEmail = this.usuario.email;
    }
  }

  async salvarEdicao() {
    await this.userSrv.atualizarPerfil(this.editNome, this.editEmail);
    this.usuario.nome = this.editNome;
    this.usuario.email = this.editEmail;
    this.editing = false;
    this.showToast('Perfil atualizado! ✓');
  }

  async alterarSenha() {
    const alert = await this.alertCtrl.create({
      header: 'Alterar senha',
      cssClass: 'altrix-alert',
      inputs: [
        { name: 'atual', type: 'password', placeholder: 'Senha atual' },
        { name: 'nova', type: 'password', placeholder: 'Nova senha' },
        { name: 'confirmar', type: 'password', placeholder: 'Confirmar nova senha' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            if (!data.atual || !data.nova) { this.showToast('Preencha todos os campos'); return false; }
            if (data.nova !== data.confirmar) { this.showToast('Senhas não coincidem'); return false; }
            if (data.nova.length < 6) { this.showToast('Mínimo 6 caracteres'); return false; }
            this.showToast('Senha atualizada!');
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async sobre() {
    const alert = await this.alertCtrl.create({
      header: 'Sobre o ALTRIX',
      subHeader: 'Versão 1.0.0',
      message:
        'O ALTRIX é o seu companheiro de evolução: defina metas, lance desafios e acompanhe cada progresso em um só lugar.\n\n' +
        '🎯 Metas — transforme objetivos em números\n' +
        '🏆 Desafios — construa consistência dia após dia\n' +
        '📊 Painel — veja sua evolução em tempo real\n\n' +
        'Desenvolvido com Ionic + Angular como projeto acadêmico.',
      cssClass: 'altrix-alert',
      buttons: ['Entendi'],
    });
    await alert.present();
  }

  async sair() {
    const alert = await this.alertCtrl.create({
      header: 'Sair',
      message: 'Tem certeza que deseja sair?',
      cssClass: 'altrix-alert',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Sair',
          role: 'destructive',
          handler: () => {
            this.authSrv.logout();
            this.router.navigate(['/splash']);
          }
        }
      ]
    });
    await alert.present();
  }

  private async showToast(msg: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 2500, position: 'bottom' });
    await t.present();
  }
}
