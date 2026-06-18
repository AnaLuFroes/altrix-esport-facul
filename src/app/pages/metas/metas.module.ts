import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MetasPage } from './metas.page';
import { MetasPageRoutingModule } from './metas-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, MetasPageRoutingModule],
  declarations: [MetasPage]
})
export class MetasPageModule {}
