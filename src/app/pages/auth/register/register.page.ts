import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/auth.service';

export const passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const senha = control.get('senha');
  const confirmar = control.get('confirmarSenha');
  return senha && confirmar && senha.value !== confirmar.value ? { passwordMismatch: true } : null;
};

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false,
})
export class RegisterPage implements OnInit {
  registerForm!: FormGroup;
  showPassword = false;
  showConfirmPassword = false;
  carregando = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastCtrl: ToastController,
    private authSrv: AuthService
  ) {}

  ngOnInit() {
    this.registerForm = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmarSenha: ['', [Validators.required]]
    }, { validators: passwordMatchValidator });
  }

  togglePassword() { this.showPassword = !this.showPassword; }
  toggleConfirmPassword() { this.showConfirmPassword = !this.showConfirmPassword; }

  async onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    if (this.carregando) return;
    this.carregando = true;

    const { nome, email, senha } = this.registerForm.value;
    try {
      await this.authSrv.cadastrar(nome, email, senha);
      const t = await this.toastCtrl.create({
        message: 'Conta criada! Bem-vindo à ALTRIX 🚀',
        duration: 2500,
        color: 'success',
        position: 'bottom'
      });
      await t.present();
      this.router.navigate(['/auth/login']);
    } catch (err: any) {
      const t = await this.toastCtrl.create({
        message: err.message || 'Erro ao criar conta.',
        duration: 3000,
        color: 'danger',
        position: 'bottom'
      });
      await t.present();
    } finally {
      this.carregando = false;
    }
  }

  irParaLogin() {
    this.router.navigate(['/auth/login']);
  }
}
