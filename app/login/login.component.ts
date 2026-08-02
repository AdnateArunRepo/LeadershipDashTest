import { Component } from '@angular/core';
import { Router } from '@angular/router';

declare var $: any;
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  constructor(public router: Router) {}
  data: any = {};

  ngOnInit(): void {
    if ($.cordys.authentication.sso.isAuthenticated()) {
      this.router.navigateByUrl('/home');
    }
  }
  login(d: any) {
    console.log('Login Data =>', d);
    const that = this;
    // if ($.cordys.authentication.sso.isAuthenticated()) {
    //   that.router.navigateByUrl('/home');
    // } else {

    // }
    $.cordys.authentication.sso
      .authenticate(d.user, d.pass)
      .done((resp: any) => {
        console.log('login successfull');

        that.router.navigateByUrl('/home');
      })
      .fail(function () {
        console.log('fail');
      })
      .always(function () {
        console.log('always');
      });
  }
}
