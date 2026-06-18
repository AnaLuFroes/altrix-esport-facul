import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  loginForm!: FormGroup;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastCtrl: ToastController,
    private authSrv: AuthService
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  async onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, senha } = this.loginForm.value;
    try {
      const success = await this.authSrv.login(email, senha);
      if (success) {
        this.router.navigate(['/tabs/home']);
      } else {
        this.showErrorToast('E-mail ou senha incorretos.');
      }
    } catch (err: any) {
      this.showErrorToast(err.message || 'Erro ao tentar fazer login.');
    }
  }

  irParaCadastro() {
    this.router.navigate(['/auth/register']);
  }

  irParaRedefinirSenha() {
    this.router.navigate(['/auth/reset-password']);
  }

  private async showErrorToast(message: string) {
    const t = await this.toastCtrl.create({
      message,
      duration: 3000,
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
