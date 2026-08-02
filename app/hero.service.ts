import { Injectable } from '@angular/core';

declare var $: any;

@Injectable({
  providedIn: 'root',
})
export class HeroService {
  constructor() {}

  xmltojson(resp: any, tag: any) {
    return $.cordys.json.findObjects(resp, tag);
  }

  ajax(method: any, namespace: any, parameters: any) {
    return new Promise((rev, rej) => {
      $.cordys.ajax({
        method: method,
        namespace: namespace,
        dataType: '* json',
        parameters: parameters,
        success: function success(resp: any) {
          rev(resp);
        },
        error: function error(e1: any, e2: any, e3: any) {
          rej([e1, e2, e3]);
        },
      });
    });
  }

start() {
  $('#intimationCardLoaderContainer').append("<div class='loader'></div>");
}
startReg() {
  $('#registrationCardLoaderContainer').append("<div class='loader'></div>");
}
startPolUpd() {
  $('#updationCardLoaderContainer').append("<div class='loader'></div>");
}
startPolDec() {
  $('#declarationsCardLoaderContainer').append("<div class='loader'></div>");
}
startClaimIntim() {
  $('#claimsIntimationCardLoaderContainer').append("<div class='loader'></div>");
}

stop() {
  $('#intimationCardLoaderContainer .loader').remove();
}
stopReg() {
  $('#registrationCardLoaderContainer .loader').remove();
}
stopPolUpd() {
  $('#updationCardLoaderContainer .loader').remove();
}
stopPolDec() {
  $('#declarationsCardLoaderContainer .loader').remove();
}
stopClaimIntim() {
  $('#claimsIntimationCardLoaderContainer .loader').remove();
}


startLoader(containerId: string) {
  $('#' + containerId).append("<div class='loader'></div>");
}

stopLoader(containerId: string) {
  $('#' + containerId + ' .loader').remove();
}

}
