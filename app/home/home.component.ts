import { Component } from '@angular/core';
import { HeroService } from '../hero.service';
import { LoaderService } from '../loader.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  isLoading$: Observable<boolean>;
  constructor(private hs: HeroService, private loaderService: LoaderService) {
    this.isLoading$ = this.loaderService.isLoading$;
  }

  ngOnInit(): void {
    this.getXMLObject();
  }

  XMLObjectData: any;
  getXMLObject() {
    this.loaderService.show();
    const that = this;
    const key = 'com/maruti/IPMS/IPMSProcessConfig.xml';

    this.hs
      .ajax('GetXMLObject', 'http://schemas.cordys.com/1.0/xmlstore', {
        key: key,
      })
      .then((resp: any) => {
        // console.log('resp1', resp);
        that.XMLObjectData = that.hs.xmltojson(resp, 'old');
        // console.log(that.XMLObjectData);
      })
      .finally(() => {
        this.loaderService.hide();
      });
  }

  createProcess(processType: any) {
    this.loaderService.show();
    const that = this;
    let body;

    this.hs
      .ajax('InitiateProcessWrapper', 'http://schemas.cordys.com/default', {
        inputMsg: processType,
      })
      .then((resp: any) => {
        // console.log('resp', resp.outputURL.text);
        if (processType == 'intimation') {
          window.open(
            that.XMLObjectData[0].Process.Common.AppServerURL +
              'app/start/web/item/' +
              resp.outputURL.text +
              '/' +
              that.XMLObjectData[0].Process.Intimation.FirstStateLayoutID,
            '_blank'
          );
        } else if (processType == 'registration') {
          window.open(
            that.XMLObjectData[0].Process.Common.AppServerURL +
              'app/start/web/item/' +
              resp.outputURL.text +
              '/' +
              that.XMLObjectData[0].Process.Registration.FirstStateLayoutID,
            '_blank'
          );
        } else if (processType == 'updation') {
          window.open(
            that.XMLObjectData[0].Process.Common.AppServerURL +
              'app/start/web/item/' +
              resp.outputURL.text +
              '/' +
              that.XMLObjectData[0].Process.Updation.FirstStateLayoutID,
            '_blank'
          );
        }

        // body = that.hs.xmltojson(resp,'data')
      })
      .finally(() => {
        this.loaderService.hide();
      });
  }
}
