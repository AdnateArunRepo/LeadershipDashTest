
import { Component, ElementRef, QueryList, ViewChild, ViewChildren } from '@angular/core';

import { HeroService } from '../hero.service';
import * as XLSX from 'xlsx';
declare var bootstrap: any;

@Component({
  selector: 'app-upload-doc',
  templateUrl: './upload-doc.component.html',
  styleUrls: ['./upload-doc.component.scss'],
})
export class UploadDocComponent {
  assetDataTable: any[] = [];
  dataFetched = false;
  dtOptions: any = {};
  showAssetDataTable = false;
  fileUploadedFlag = false;
  filePath: any;
  constructor(private hs: HeroService) {}


  @ViewChild('assetCardLoaderContainer') assetCardRef!: ElementRef;

 
  // filePath:string = 'D://OTMSIL//AppWorksPlatformCE//marutiInst//content//ExcellUploadMSIL//';


  base64File: string | null = null;
  fileName: string | null = null;
  itemId: number | null = null;
  value: string = '';

  ngOnInit(): void {
    this.getItemIdFromUrl();
     this.getXMLData();
  }

  getItemIdFromUrl(): void {
    const fullUrl = window.location.href;
    console.log('fullurl', fullUrl);
    const queryString = fullUrl.split('?')[1];
    console.log('queryString', queryString);
    if (queryString) {
      const params = new URLSearchParams(queryString);
      const itemid = params.get('itemid');
      console.log('itemid', itemid);
      const value = params.get('value');
      this.itemId = itemid ? +itemid : null;
      this.value = value || '';
    }
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      console.log('File Name:', this.fileName);
      const reader = new FileReader();
      reader.onload = () => {
        // const base64String = (reader.result as string).split(',')[1];
        this.base64File = (reader.result as string).split(',')[1]; // store globally

        console.log(this.base64File);
        this.uploadExcelFile();
      };
      reader.readAsDataURL(file);
    }
  }

  uploadedFileName: string | null = null;
  uploadExcelFile() {
    console.log('Uploading file:', this.fileName);
     this.hs.startLoader('assetCardLoaderContainer'); 
     debugger;
    this.hs
      .ajax(
        'UploadDocument',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
        {
          FileName: this.fileName || '',
          FileContent: this.base64File || '',
        }
      )
      .then((resp: any) => {
         this.hs.stopLoader('assetCardLoaderContainer'); 
        console.log(
          'SERVICE RESPONSE:',
          resp.tuple.old.uploadDocument.uploadDocument
        );
        this.uploadedFileName = resp.tuple.old.uploadDocument.uploadDocument;
        this.uploadDocument();
      })
      .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });
  }

  uploadDocument() {
    this.hs
      .ajax(
        'ReadInsertExcelFile',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
        {
          ExcelfilePath:
            // "D://OTMSIL//AppWorksPlatformCE//marutiInst//content//ExcellUploadMSIL//IT Asset Calculated File.xlsx"
            this.filePath + this.uploadedFileName,
        }
      )
      .then((resp: any) => {
        this.hs.stop();
        console.log('SERVICE RESPONSE:', resp);
        this.fileUploadedFlag = true;
        this.IntimationCalculation();
        try {
          const tuples = resp?.tuple || [];
          this.assetDataTable = tuples.map((t: any) => t.old.IT_ASSET);
        } catch (e) {
          console.error('Error parsing response:', e);
          this.assetDataTable = [];
        }

        this.dataFetched = true;
        // ----
        this.showAssetDataTable = false;

        setTimeout(() => {
          if (this.assetDataTable.length > 0) {
            this.setupDataTable();
            this.showAssetDataTable = true;
            const modal = new bootstrap.Modal(
              document.getElementById('assetTableModal')
            );
            modal.show();
          }
        }, 0);
      })

      .catch((error) => {
        console.error('Service call failed:', error);
        this.assetDataTable = [];
        this.dataFetched = true;
      });
  }

  setupDataTable() {
    this.dtOptions = {
      pagingType: 'full',
      pageLength: 5,
      lengthMenu: [5, 10, 15, 20],
      processing: false,
      responsive: true,
      ordering: false,
      language: {
        emptyTable: 'No data available in table',
      },
      data: this.assetDataTable, // feed local data instead of ajax
      columns: [
        // { title: 'SL No', data: 'SL_NO' },
        { title: 'Asset Code', data: 'ASSET_CODE' },
        { title: 'Asset Category', data: 'ASSET_CAT' },
        { title: 'Model Number', data: 'MODEL_NUMBER' },
        { title: 'Make', data: 'MAKE' },
        { title: 'Serial No', data: 'ASSET_SERIAL_NO' },
        { title: 'Procurement Cost', data: 'PROCUREMENT_COST' },
        { title: 'Status', data: 'STATUS' },
        { title: 'Record Status', data: 'RECORD_STATUS' },
      ],
    };
  }

  exportToExcel(excelData: any[]): void {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Policy Data');

    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = window.URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Policy_Report_${this.getFormattedTimestamp()}.xlsx`;
    anchor.click();

    window.URL.revokeObjectURL(url);
    // this.clearModalFields();
  }

  private getFormattedTimestamp(): string {
    const now = new Date();

    const pad = (n: number) => n.toString().padStart(2, '0');

    const day = pad(now.getDate());
    const month = pad(now.getMonth() + 1);
    const year = now.getFullYear();

    const hours = pad(now.getHours());
    const minutes = pad(now.getMinutes());
    const seconds = pad(now.getSeconds());

    return `${day}${month}${year}T${hours}${minutes}${seconds}`;
  }

  base64Content: string | null = null;
  downloadFileBase64() {
    this.hs
      .ajax(
        'DownloadFile',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
        {
          filePath: this.filePath + this.uploadedFileName,
        }
      )
      .then((resp: any) => {
        this.hs.stop();
        console.log(
          'SERVICE RESPONSE BASE64:',
          resp.tuple.old.downloadFile.downloadFile
        );
        this.base64Content = resp.tuple.old.downloadFile.downloadFile;

        if (this.base64Content) {
          const blob = this.base64ToBlob(
            this.base64Content,
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          );
          const url = window.URL.createObjectURL(blob);

          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download =
            this.uploadedFileName || `Downloaded_${Date.now()}.xlsx`;
          anchor.click();

          window.URL.revokeObjectURL(url);
        }
      })
      .catch((error) => {
        console.error('Service call failed:', error);
        this.assetDataTable = [];
        this.dataFetched = true;
      });
  }

  private base64ToBlob(
    base64: string,
    contentType = '',
    sliceSize = 512
  ): Blob {
    const byteCharacters = atob(base64);
    const byteArrays: Uint8Array[] = [];
    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize);
      const byteNumbers = new Array(slice.length);

      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    return new Blob(byteArrays, { type: contentType });
  }


  IntimationCalculation() {
    this.hs
      .ajax(
        'IntimationFileCalculationAngular',
        'http://schemas.cordys.com/default',
        {
          filePath: this.filePath + this.uploadedFileName,
          itemID: this.itemId
        }
      )
      .then((resp: any) => {
        this.hs.stop();
        console.log(
          'SERVICE RESPONSE:', resp
        );
      })
      .catch((error) => {
        console.error('Service call failed:', error);
        this.assetDataTable = [];
        this.dataFetched = true;
      });
  }


  getXMLData(){
    this.hs
      .ajax(
        'GetXMLObject',
        'http://schemas.cordys.com/1.1/stylestore',
        {
          key : '/com/maruti/IPMS/IPMSProcessConfig.xml'
        }
      )
      .then((resp: any) => {
        this.filePath = resp.tuple.old.Process.Common.UploadFilePath;
       console.log('Process Data:', resp.tuple.old.Process.Common.UploadFilePath);
      });

  }

}
