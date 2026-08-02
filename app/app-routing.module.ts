import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { IpmsinboxComponent } from './ipmsinbox/ipmsinbox.component';
import { ButtonComponentComponent } from './button-component/button-component.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { CommonModule } from '@angular/common';
import { IpmsMasterDocDownloadComponent } from './ipms-master-doc-download/ipms-master-doc-download.component';
import { UploadDocComponent } from './upload-doc/upload-doc.component';

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'home', component: HomeComponent },
  { path: 'inbox', component: IpmsinboxComponent },
  { path: 'download', component: ButtonComponentComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'uploadDoc', component: UploadDocComponent },
  
  { path: 'ipmsmasterdoc', component: IpmsMasterDocDownloadComponent}
];

@NgModule({
  imports: [RouterModule.forRoot(routes),CommonModule],
  exports: [RouterModule],
})
export class AppRoutingModule {}
