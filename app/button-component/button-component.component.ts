import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { HeroService } from '../hero.service';

@Component({
  selector: 'app-button-component',
  templateUrl: './button-component.component.html',
  styleUrls: ['./button-component.component.scss']
})
export class ButtonComponentComponent {
  content:any;
  filename:any;
  fullUrl:any;
  itemId: any;

  constructor(private hs: HeroService, 
    private location: Location) {}

    ngOnInit(): void {
    this.getItemIdFromUrl();
  }

  getItemIdFromUrl(): void {
    this.fullUrl = window.location.href;
    console.log('fullurl', this.fullUrl);
    //alert(this.fullUrl);
    this.itemId = this.fullUrl.split('=')[1];
    // console.log('queryString', queryString);
    // if (queryString) {
    //   const params = new URLSearchParams(queryString);
    // console.log('params', params);
    //   const itemid = params.get('itemid');
    // console.log('itemid', itemid);
    //   this.itemId = itemid ? +itemid : null;
    // }
  }
  
  onClick(): void {
    if (!this.itemId) {
      console.error("Item ID is missing in the URL.");
      return;
    }
    const that = this;
    this.hs
      .ajax(
        'DownloadIPMSClaimDocs',
        'http://schemas.cordys.com/default',
        {
          itemid: this.itemId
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
