import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { HeroService } from '../hero.service';

@Component({
  selector: 'app-ipms-master-doc-download',
  templateUrl: './ipms-master-doc-download.component.html',
  styleUrls: ['./ipms-master-doc-download.component.scss']
})
export class IpmsMasterDocDownloadComponent {
  content:any;
  filename:any;
  itemId: number | null = null;
  value: string = '';

   constructor(private hs: HeroService, 
    private location: Location) {}

    ngOnInit(): void {
    this.getItemIdFromUrl();
  }

  getItemIdFromUrl(): void {
    const fullUrl = window.location.href;
    console.log('fullurl', fullUrl);
    const queryString = fullUrl.split('?')[1];
    console.log('queryString', queryString);
    if (queryString) {
      const params = new URLSearchParams(queryString);
    console.log('params', params);
      const itemid = params.get('itemid');
    console.log('itemid', itemid);
    const value = params.get('value');
    console.log('value', value);
      this.itemId = itemid ? +itemid : null;
      this.value = value || '';
    }
  }

  onClick(): void {
    if (!(this.itemId && this.value)) {
      console.error("Item ID and Value is missing in the URL.");
      return;
    }
    const that = this;
    this.hs
      .ajax(
        'DownloadIPMSMasterDocs',
        'http://schemas.cordys.com/default',
        {
          itemid: this.itemId,
          Value: this.value
        }
      ).then((resp:any)=>{
        that.content=that.hs.xmltojson(resp, 'content')[0];
        that.filename=that.hs.xmltojson(resp, 'filename')[0];
        console.log("resp=> ",resp);
        
         console.log("downloadcon =>",that.content);
         console.log("downloadcon =>",that.filename);
        
        that.downloadBase64File(that.content.text, that.filename.text);
      })
  }

    downloadBase64File(base64Data: string, fileName: string) {
    const linkSource = `data:application/zip;base64,${base64Data}`;
    const downloadLink = document.createElement('a');
    downloadLink.href = linkSource;
    downloadLink.download = fileName;
    downloadLink.click();
  }
}
