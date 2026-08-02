import { LOCALE_ID, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { LoginComponent } from './login/login.component';
import { FormsModule } from '@angular/forms';
import { HomeComponent } from './home/home.component';
import { LoaderComponent } from './loader/loader.component';
import { IpmsinboxComponent } from './ipmsinbox/ipmsinbox.component';
import { ButtonComponentComponent } from './button-component/button-component.component';
import { DashboardComponent } from './dashboard/dashboard.component';
 import { NgChartsModule } from 'ng2-charts';
import { IpmsMasterDocDownloadComponent } from './ipms-master-doc-download/ipms-master-doc-download.component';
import { DataTablesModule } from 'angular-datatables';
import { registerLocaleData } from '@angular/common';
import localeIndia from '@angular/common/locales/en-IN';
import { UploadDocComponent } from './upload-doc/upload-doc.component';

registerLocaleData(localeIndia);

@NgModule({
  declarations: [AppComponent, LoginComponent, HomeComponent, LoaderComponent, IpmsinboxComponent, ButtonComponentComponent, DashboardComponent,IpmsMasterDocDownloadComponent, UploadDocComponent],
  imports: [BrowserModule, AppRoutingModule, FormsModule,NgChartsModule,DataTablesModule],
  providers: [{ provide: LocationStrategy, useClass: HashLocationStrategy }, { provide: LOCALE_ID, useValue: 'en-IN' }],
  bootstrap: [AppComponent],
})
export class AppModule {}
