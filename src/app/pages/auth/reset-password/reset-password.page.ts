import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  standalone: false,
})
export class ResetPasswordPage implements OnInit {
  resetForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastCtrl: ToastController,
    private authSrv: AuthService
  ) {}

  ngOnInit() {
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  async onSubmit() {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    const { email } = this.resetForm.value;
    try {
      const success = await this.authSrv.atualizarSenha(email, 'altrix123');
      if (success) {
        const t = await this.toastCtrl.create({
          message: 'Senha redefinida para "altrix123"! Use-a para entrar.',
          duration: 5000,
          color: 'success',
          position: 'bottom',
          buttons: [{ text: 'OK', role: 'cancel' }]
        });
        await t.present();
        this.router.navigate(['/auth/login']);
      } else {
        this.showErrorToast('E-mail não encontrado no sistema.');
      }
    } catch (err: any) {
      this.showErrorToast(err.message || 'Erro ao redefinir senha.');
    }
  }

  irParaLogin() {
    this.router.navigate(['/auth/login']);
  }

  private async showErrorToast(message: string) {
    const t = await this.toastCtrl.create({
      message,
      duration: 3500,
      color: 'danger',
      position: 'bottom',
      buttons: [{ text: 'OK', role: 'cancel' }],
      htmlAttributes: {
        role: 'alert'
      }
    });
    await t.present();
  }
}
