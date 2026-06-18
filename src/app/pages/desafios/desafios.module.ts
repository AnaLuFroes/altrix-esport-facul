import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DesafiosPage } from './desafios.page';
import { DesafiosPageRoutingModule } from './desafios-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, DesafiosPageRoutingModule],
  declarations: [DesafiosPage]
})
export class DesafiosPageModule {}
