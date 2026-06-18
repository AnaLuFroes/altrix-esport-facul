import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { defineCustomElements as defineJeepSqlite } from 'jeep-sqlite/loader';
import { AppModule } from './app/app.module';

defineJeepSqlite(window);

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));
