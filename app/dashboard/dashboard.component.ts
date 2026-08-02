import { Component, ElementRef, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartConfiguration, ChartType } from 'chart.js';
import { HeroService } from '../hero.service';
import { DataTableDirective } from 'angular-datatables';
import { Subject } from 'rxjs';
// import * as bootstrap from 'bootstrap'
import * as XLSX from 'xlsx';
import { OnInit } from '@angular/core';
import { HttpClient, HttpEventType, HttpHeaders } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';


declare var $: any;

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  // constructor(private hs: HeroService) {}
  constructor(private hs: HeroService, private http: HttpClient, private fb: FormBuilder) {
    this.escalationForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      dept:  ['', Validators.required],
      info: ['', Validators.required],
      mobile: ['', Validators.required],
      status: ['Active', Validators.required]
    });
  }

  //escalation ui content
  private readonly ESC_NS = 'http://schemas.cordys.com/IPMSEscalationWsAppPackage';
  private readonly M_GET_LIST = 'GetEscalationList';
  private readonly M_CREATE = 'CreateEscalation';
  private readonly M_UPDATE = 'UpdateEscalation';
  private readonly M_DELETE = 'DeleteEscalation';
  private readonly M_BULKDEL = 'BulkDeleteEscalation';

  escalationList: Array<any> = [];
  escalationForm!: FormGroup;
  editMode = false;
  editId: string | number | null = null;
  saving = false;

  // selection for bulk actions
  selectedIds = new Set<string | number>();
  allSelected = false;


  ngOnInit(): void {
    this.getXMLData();
    
    this.loadEscalationList(); //added for the escalation screen
  }

  myTableNames: { [key: string]: string } = {};

  getXMLData() {
    this.hs
      .ajax(
        'GetXMLObject',
        'http://schemas.cordys.com/1.1/stylestore',
        {
          key: '/com/maruti/IPMS/IPMSProcessConfig.xml'
        }
      )
      .then((resp: any) => {
        const processData = resp.tuple.old.Process;

        const tableNames: { [key: string]: string } = {};

        Object.keys(processData).forEach(key => {
          if (
            key !== "Common" &&
            key !== "@xmlns" &&
            processData[key]?.tableName
          ) {
            tableNames[key] = processData[key].tableName.toUpperCase();
          }
        });

        console.log(tableNames);
        this.myTableNames = tableNames;
        this.getAllData();



      });

  }

  getAllData() {
    this.getAllIntimationRecords();
    this.getAllRegistrationRecords();
    this.getAllPolicyUpdationRecordsFxn();
    this.getAllPolicyDeclarationRecordsFxn();
    this.getAllClaimsIntimationRecordsFxn();
  }
  
  dtOptions: DataTables.Settings = {};
  dtOptions2: DataTables.Settings = {};
  dtOptions3: DataTables.Settings = {};
  dtOptions4: DataTables.Settings = {};
  dtOptions5: DataTables.Settings = {};
  
  @ViewChild(DataTableDirective, { static: false })
  dtElement: any = DataTableDirective;
  dtElement2: any = DataTableDirective;
  dtElement3: any = DataTableDirective;
  dtElement4: any = DataTableDirective;
  dtElement5: any = DataTableDirective;

  dtTrigger: Subject<any> = new Subject<any>();
  dtTrigger2: Subject<any> = new Subject<any>();

  @ViewChildren('cardRef', { read: ElementRef }) cards!: QueryList<ElementRef>;
  @ViewChild('sectionObserver', { static: true }) section!: ElementRef;

  ngAfterViewInit() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const cardElement = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          cardElement.classList.remove('puff-in-center');
          void cardElement.offsetWidth;
          cardElement.classList.add('puff-in-center');
        }
      });
    }, { threshold: 0.2 });

    this.cards.changes.subscribe(() => {
      this.cards.forEach((card) => observer.observe(card.nativeElement));
    });

    this.cards.forEach((card) => observer.observe(card.nativeElement));


  }




  ngOnDestroy(): void {
    if ($.fn.DataTable.isDataTable('#tableData1')) {
      $('#tableData1').DataTable().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData2')) {
      $('#tableData2').DataTable().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData3')) {
      $('#tableData3').DataTable().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData4')) {
      $('#tableData4').DataTable().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData5')) {
      $('#tableData5').DataTable().destroy();
    }
  }

  //  rerender(): void {
  //   if ($.fn.DataTable.isDataTable('#tableData1')) {
  //     const table = $('#tableData1').DataTable();
  //     table.ajax.reload(null, false);
  //   }
  // }

  // rerender(): void {
  //   if ($.fn.DataTable.isDataTable('#tableData1')) {
  //     $('#tableData1').DataTable().ajax.reload();
  //   }
  //   if ($.fn.DataTable.isDataTable('#tableData2')) {
  //     $('#tableData2').DataTable().ajax.reload();
  //   }
  // }

  rerender(): void {
    if ($.fn.DataTable.isDataTable('#tableData1')) {
      const table = $('#tableData1').DataTable();
      table.clear();
      table.rows.add(this.policyIntimationDataTable);
      table.draw();
    }

    if ($.fn.DataTable.isDataTable('#tableData2')) {
      const table = $('#tableData2').DataTable();
      table.clear();
      table.rows.add(this.policyRegistrationDataTable);
      table.draw();
    }
    if ($.fn.DataTable.isDataTable('#tableData3')) {
      const table = $('#tableData3').DataTable();
      table.clear();
      table.rows.add(this.policyUpdationDataTable);
      table.draw();
    }
    if ($.fn.DataTable.isDataTable('#tableData4')) {
      const table = $('#tableData4').DataTable();
      table.clear();
      table.rows.add(this.policyDeclarationsDataTable);
      table.draw();
    }
    if ($.fn.DataTable.isDataTable('#tableData5')) {
      const table = $('#tableData5').DataTable();
      table.clear();
      table.rows.add(this.claimsIntimationDataTable);
      table.draw();
    }
  }

  // stats = [
  //   { title: 'Total Policy Intimations', value: 125, icon: 'bi bi-file-earmark' },
  //   { title: 'Total Policy Registrations', value: 98, icon: 'bi bi-file-earmark-text' },
  //   { title: 'Policy Updates', value: 37, icon: 'bi bi-arrow-repeat' },
  //   { title: 'Claims Intimated', value: 15, icon: 'bi bi-file-earmark-medical' },
  //   { title: 'Marine Declarations (This Month)', value: 20, icon: 'bi bi-ship' }
  // ];

  // recentActivities = [
  //   'Policy #Pn234 registered by Agent X',
  //   'Claim #C804 filed under Policy PS78',
  //   'Marine declaration submitted for April 2025',
  //   'Policy #PS57 Intimated by Customer Y',
  //   'Policy #PS45 updated by Underwriter Z'
  // ];

  // tasks = [
  //   '5 Claims Pending Review',
  //   '8 Policies Awaiting Final Registration',
  //   '3 Marine Declarations Pending Verification',
  //   '2 Flagged Policies'
  // ];

  //   // Monthly Bar Chart
  // monthlyChartLabels = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  // monthlyChartData: ChartConfiguration<'bar'>['data'] = {
  //   labels: this.monthlyChartLabels,
  //   datasets: [
  //     { data: [40, 60, 50, 45, 70, 55, 80], label: 'Intimations', backgroundColor: '#ffdc73 ' },
  //     { data: [30, 35, 40, 50, 60, 45, 78], label: 'Registrations', backgroundColor: '#60a5fa' }
  //   ]
  // };
  // barChartOptions: ChartConfiguration<'bar'>['options'] = {
  //   responsive: true,
  //   plugins: { legend: { position: 'top' } }
  // };

  // Pie Chart
  // claimsPieLabels = ['Approved', 'Rejected', 'Pending'];
  // claimsPieData: ChartConfiguration<'pie'>['data'] = {
  //   labels: this.claimsPieLabels,
  //   datasets: [{
  //     data: [34, 26, 40],
  //     backgroundColor: ['#3b82f6', '#ef4444', '#facc15']
  //   }]
  // };
  // pieChartOptions: ChartConfiguration<'pie'>['options'] = {
  //   responsive: true,
  //   plugins: {
  //     legend: {
  //        position: 'bottom',
  //        labels: {
  //        font: {
  //         family: 'Arial',
  //         size: 14,
  //         weight: 'bold',
  //       },
  //       color: '#4B5563',
  //       padding: 5,
  //       usePointStyle: true,
  //       pointStyle: 'rectRounded'
  //     }
  //       }
  //     }
  // };

  // Line Chart
  // lineChartLabels = ['Apr', 'May', 'Jun', 'Jul', 'Aug'];
  // lineChartData: ChartConfiguration<'line'>['data'] = {
  //   labels: this.lineChartLabels,
  //   datasets: [
  //     {
  //       data: [20, 30, 45, 35, 50],
  //       label: 'Tavandan',
  //       borderColor: '#3b82f6',
  //       fill: false,
  //       tension: 0.3
  //     }
  //   ]
  // };
  // lineChartOptions: ChartConfiguration<'line'>['options'] = {
  //   responsive: true,
  //   plugins: { legend: { position: 'top' } },
  //   scales: {
  //     y: { beginAtZero: true }
  //   }
  // };

  IntimationReqTotalCount: any;
  IntimationReqApprovedCount: any;
  IntimationReqInprogressCount: any;
  getTotalIntimationCount() {
    this.hs
      .ajax(
        'GetPolicyIntimationTotalCount',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {}
      )
      .then((resp: any) => {
        // console.log("resp=> ",resp);
        const tableName = this.myTableNames["Intimation"];
        this.IntimationReqTotalCount =
          resp?.tuple?.old?.[tableName].TOTAL_COUNT;
        //    console.log(" this.IntimationReqTotalCount", this.IntimationReqTotalCount);
        this.IntimationReqApprovedCount =
          resp?.tuple?.old?.[tableName].APPROVED_COUNT;
        this.IntimationReqInprogressCount =
          this.IntimationReqTotalCount - this.IntimationReqApprovedCount;
      });
  }

  getAllIntimationRecordsData: any = [];
  PolicyIntimationData: any = {};

  getAllIntimationRecords() {
    this.hs
      .ajax(
        'Get_All_Intimation_Data',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {}
      )
      .then((resp: any) => {
        const tableName = this.myTableNames["Intimation"];
        this.getAllIntimationRecordsData = this.ensureArray(resp.tuple)
          .filter((item: any) => item?.old?.[tableName]?.STATUS)
          .map((item: any) => {
            const data = item?.old?.[tableName] || {};
            return {
              REQUESTID: data?.REQUESTID || '',
              TYPEOFREQUEST: data?.TYPEOFREQUEST || '',
              TOTALSUMINSURED: data?.TOTALSUMINSURED || '',
              DESCRIPTION: data?.DESCRIPTION || '',
              STATUS: data?.STATUS || '',
              POLICYMAPPED: data?.ISUSED || '',
              CATEGORY: data?.CATEGORY || '',
              SUBCATEGORY: data?.SUBCATEGORY || '',
              DEPARTMENT: data?.DEPARTMENT || '',
              UPDATEDDEPARTMENT: data?.UPDATEDDEPARTMENT || '',
            };
          });

        // this.getAllIntimationRecordsData = resp.tuple;

        this.PolicyIntimationData.total =
          this.getAllIntimationRecordsData.length;
        let approvedCount: number = 0;
        let rejectedCount: number = 0;
        let approvedSum: number = 0;
        let rejectedSum: number = 0;
        let TotalSum: number = 0;
        // let TotalCount: number = 0;

        for (let i = 0; i < this.getAllIntimationRecordsData.length; i++) {
          const currentStatus = this.getAllIntimationRecordsData[i]?.STATUS;

          if (currentStatus && currentStatus === 'Approved') {
            approvedCount = approvedCount + 1;
            approvedSum =
              approvedSum +
              Number(this.getAllIntimationRecordsData[i]?.TOTALSUMINSURED || 0);
          } else if (currentStatus && currentStatus.includes('Rejected')) {
            rejectedCount = rejectedCount + 1;
            rejectedSum =
              rejectedSum +
              Number(this.getAllIntimationRecordsData[i]?.TOTALSUMINSURED || 0);
          }
          TotalSum =
            TotalSum +
            Number(this.getAllIntimationRecordsData[i]?.TOTALSUMINSURED || 0);
          // TotalCount = TotalCount + 1;
        }

        //   this.PolicyIntimationData.total = TotalCount;
        this.PolicyIntimationData.approved = approvedCount;
        this.PolicyIntimationData.approvedSum = approvedSum;
        this.PolicyIntimationData.rejected = rejectedCount;
        this.PolicyIntimationData.rejectedSum = rejectedSum;
        this.PolicyIntimationData.totalSum = TotalSum;
        this.PolicyIntimationData.pending = Number(
          this.PolicyIntimationData.total -
          (this.PolicyIntimationData.approved +
            this.PolicyIntimationData.rejected)
        );
        this.PolicyIntimationData.pendingSum = Number(
          this.PolicyIntimationData.totalSum -
          (this.PolicyIntimationData.approvedSum +
            this.PolicyIntimationData.rejectedSum)
        );
        this.buildSummaryCards();
        // this.dataTable();
      });
  }

  getAllRegistrationRecordsData: any = [];
  PolicyRegistrationData: any = {};
  policyNumbersArray = new Set<string>();
  vendorNamesArray = new Set<string>();
  getAllRegistrationRecords() {
    this.hs
      .ajax(
        'Get_All_Registration_Data',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {}
      )
      .then((resp: any) => {
        const tableName = this.myTableNames["Registration"];
        this.getAllRegistrationRecordsData = (resp.tuple || [])
          .filter(
            (item: any) => item?.old?.[tableName]?.STATUS
          )
          .map((item: any) => {
            const data = item?.old?.[tableName] || {};

            if (data?.POLICYNUMBER) {
              this.policyNumbersArray.add(data.POLICYNUMBER);
            }

            if (data?.VENDORNAME) {
              this.vendorNamesArray.add(data.VENDORNAME);
            }

            return {
              POLICYNUMBER: data?.POLICYNUMBER || '',
              REGISTRATION_CATEGORY: data?.REGISTRATION_CATEGORY || '',
              REGISTRATION_SUBCATEGORY: data?.REGISTRATION_SUBCATEGORY || '',
              POLICYSTARTDATE: data?.POLICYSTARTDATE || '',
              POLICYENDDATE: data?.POLICYENDDATE || '',
              SUMINSURED: data?.SUMINSURED || '',
              INSUREDNAME: data?.INSUREDNAME || '',
              PREMIUM: data?.PREMIUM || '',
              S_CREATEDDATE: data?.S_CREATEDDATE || '',
              CreatedBy: '',
              DYNAMICFINANCIALYEAR: data?.DYNAMICFINANCIALYEAR || '',
              STATUS: data?.STATUS || '',
            };
          });

        // this.getAllIntimationRecordsData = resp.tuple;

        this.PolicyRegistrationData.total =
          this.getAllRegistrationRecordsData.length;
        let approvedCount: number = 0;
        let rejectedCount: number = 0;
        let approvedSum: number = 0;
        let rejectedSum: number = 0;
        let TotalSum: number = 0;
        //   let TotalCount: number = 0;

        for (let i = 0; i < this.getAllRegistrationRecordsData.length; i++) {
          const currentStatus = this.getAllRegistrationRecordsData[i]?.STATUS;

          if (currentStatus && currentStatus === 'Approved') {
            approvedCount = approvedCount + 1;
            approvedSum =
              approvedSum +
              Number(this.getAllRegistrationRecordsData[i]?.SUMINSURED || 0);
          } else if (currentStatus && currentStatus.includes('Rejected')) {
            rejectedCount = rejectedCount + 1;
            rejectedSum =
              rejectedSum +
              Number(this.getAllRegistrationRecordsData[i]?.SUMINSURED || 0);
          }
          TotalSum =
            TotalSum +
            Number(this.getAllRegistrationRecordsData[i]?.SUMINSURED || 0);
        }

        this.PolicyRegistrationData.approved = approvedCount;
        this.PolicyRegistrationData.approvedSum = approvedSum;
        this.PolicyRegistrationData.rejected = rejectedCount;
        this.PolicyRegistrationData.rejectedSum = rejectedSum;
        this.PolicyRegistrationData.totalSum = TotalSum;
        this.PolicyRegistrationData.pending = Number(
          this.PolicyRegistrationData.total -
          (this.PolicyRegistrationData.approved +
            this.PolicyRegistrationData.rejected)
        );
        this.PolicyRegistrationData.pendingSum = Number(
          this.PolicyRegistrationData.totalSum -
          (this.PolicyRegistrationData.approvedSum +
            this.PolicyRegistrationData.rejectedSum)
        );
        this.buildSummaryCards();
        // this.dataTable();
      });
  }

  getAllPolicyUpdationRecords: any = [];
  PolicyUpdationData: any = {};
  getAllPolicyUpdationRecordsFxn() {
    this.hs
      .ajax(
        'Get_All_Updation_Data',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {}
      )
      .then((resp: any) => {
        const tableName = this.myTableNames["Updation"];
        this.getAllPolicyUpdationRecords = (resp.tuple || [])
          .filter((item: any) => item?.old?.[tableName]?.STATUS)
          .map((item: any) => {
            const data = item?.old?.[tableName] || {};
            return {
              ENDORSEMENTNUMBER: data?.ENDORSEMENTNUMBER || '',
              POLICYNUMBER: data?.POLICYNUMBER || '', //not found
              REGISTRATION_CATEGORY: data?.REGISTRATION_CATEGORY || '',
              REGISTRATION_SUBCATEGORY: data?.REGISTRATION_SUBCATEGORY || '',
              STATUS: data?.STATUS || '',
              UPDATIONDATE: data?.UPDATIONDATE || '',
              S_CREATEDDATE: data?.S_CREATEDDATE || '',
              USERID: data?.USERDN.split(',')[0] || '',
              TOTALSUMINSURED: data?.TOTALSUMINSURED || '',
            };
          });

        // this.getAllIntimationRecordsData = resp.tuple;

        this.PolicyUpdationData.total = this.getAllPolicyUpdationRecords.length;
        let approvedCount: number = 0;
        let rejectedCount: number = 0;
        let approvedSum: number = 0;
        let rejectedSum: number = 0;
        let TotalSum: number = 0;
        let TotalCount: number = 0;

        for (let i = 0; i < this.getAllPolicyUpdationRecords.length; i++) {
          const currentStatus = this.getAllPolicyUpdationRecords[i]?.STATUS;

          if (currentStatus && currentStatus === 'Approved') {
            approvedCount = approvedCount + 1;
            approvedSum =
              approvedSum +
              Number(this.getAllPolicyUpdationRecords[i]?.TOTALSUMINSURED || 0);
          } else if (currentStatus && currentStatus.includes('Rejected')) {
            rejectedCount = rejectedCount + 1;
            rejectedSum =
              rejectedSum +
              Number(this.getAllPolicyUpdationRecords[i]?.TOTALSUMINSURED || 0);
          }
          TotalSum =
            TotalSum +
            Number(this.getAllPolicyUpdationRecords[i]?.TOTALSUMINSURED || 0);
          TotalCount = TotalCount + 1;
        }

        this.PolicyUpdationData.total = TotalCount;
        this.PolicyUpdationData.approved = approvedCount;
        this.PolicyUpdationData.approvedSum = approvedSum;
        this.PolicyUpdationData.rejected = rejectedCount;
        this.PolicyUpdationData.rejectedSum = rejectedSum;
        this.PolicyUpdationData.totalSum = TotalSum;
        this.PolicyUpdationData.pending = Number(
          this.PolicyUpdationData.total -
          (this.PolicyUpdationData.approved +
            this.PolicyUpdationData.rejected)
        );
        this.PolicyUpdationData.pendingSum = Number(
          this.PolicyUpdationData.totalSum -
          (this.PolicyUpdationData.approvedSum +
            this.PolicyUpdationData.rejectedSum)
        );
        this.buildSummaryCards();
        // this.dataTable();
      });
  }

  getAllPolicyDeclarationsRecords: any = [];
  PolicyDeclarationsData: any = {};
  getAllPolicyDeclarationRecordsFxn() {
    this.hs
      .ajax(
        'GET_ALL_DECLARATIONS_DATA ',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {}
      )
      .then((resp: any) => {
        const tableName = this.myTableNames["Declaration"];
        this.getAllPolicyDeclarationsRecords = (resp.tuple || [])
          .filter(
            (item: any) =>
              item?.old?.[tableName]?.STATUS
          )
          .map((item: any) => {
            const data =
              item?.old?.[tableName] || {};
            return {
              DECLARATIONID: data?.DECLARATIONID || '',
              DECLARATIONFOR: data?.DECLARATIONFOR || '', //not found
              DECLARATIONTYPE: data?.DECLARATIONTYPE || '',
              MONTH: data?.MONTH || '',
              DECLAREDVALUE: data?.DECLAREDVALUE || '',
              DESCRIPTION: data?.DESCRIPTION || '',
              CREATEDBY_ID: data?.CREATEDBY_ID || '',
              S_CREATEDDATE: data?.S_CREATEDDATE || '',
              STATUS: data?.STATUS || '',
            };
          });

        // this.getAllIntimationRecordsData = resp.tuple;

        this.PolicyDeclarationsData.total =
          this.getAllPolicyDeclarationsRecords.length;
        let approvedCount: number = 0;
        let rejectedCount: number = 0;
        let approvedSum: number = 0;
        let rejectedSum: number = 0;
        let TotalSum: number = 0;
        //   let TotalCount: number = 0;

        for (let i = 0; i < this.getAllPolicyDeclarationsRecords.length; i++) {
          const currentStatus = this.getAllPolicyDeclarationsRecords[i]?.STATUS;

          if (currentStatus && currentStatus === 'Approved') {
            approvedCount = approvedCount + 1;
            approvedSum =
              approvedSum +
              Number(
                this.getAllPolicyDeclarationsRecords[i]?.DECLAREDVALUE || 0
              );
          } else if (currentStatus && currentStatus.includes('Rejected')) {
            rejectedCount = rejectedCount + 1;
            rejectedSum =
              rejectedSum +
              Number(
                this.getAllPolicyDeclarationsRecords[i]?.DECLAREDVALUE || 0
              );
          }
          TotalSum =
            TotalSum +
            Number(this.getAllPolicyDeclarationsRecords[i]?.DECLAREDVALUE || 0);
          //    TotalCount = TotalCount + 1;
        }

        //  this.PolicyDeclarationsData.total = TotalCount;
        this.PolicyDeclarationsData.approved = approvedCount;
        this.PolicyDeclarationsData.approvedSum = approvedSum;
        this.PolicyDeclarationsData.rejected = rejectedCount;
        this.PolicyDeclarationsData.rejectedSum = rejectedSum;
        this.PolicyDeclarationsData.totalSum = TotalSum;
        this.PolicyDeclarationsData.pending = Number(
          this.PolicyDeclarationsData.total -
          (this.PolicyDeclarationsData.approved +
            this.PolicyDeclarationsData.rejected)
        );
        this.PolicyDeclarationsData.pendingSum = Number(
          this.PolicyDeclarationsData.totalSum -
          (this.PolicyDeclarationsData.approvedSum +
            this.PolicyDeclarationsData.rejectedSum)
        );
        this.buildSummaryCards();
        // this.dataTable();
      });
  }

  getAllClaimsIntimationRecords: any = [];
  ClaimsIntimationData: any = {};
  claimsDistinctPolicyNumbers = new Set<string>();

  getAllClaimsIntimationRecordsFxn() {
    this.hs
      .ajax(
        'Get_All_Claims_Data',
        'http://schemas.cordys.com/IPMSClaimsWSAppPackage',
        {}
      )
      .then((resp: any) => {
        const tableName = this.myTableNames["ClaimIntimation"];
        this.getAllClaimsIntimationRecords = this.ensureArray((resp.tuple))
          .filter(
            (item: any) =>
              item?.old?.[tableName]?.STATUS
          )
          .map((item: any) => {
            const data =
              item?.old?.[tableName] || {};

            if (data?.POLICYNUMBER) {
              this.claimsDistinctPolicyNumbers.add(data.POLICYNUMBER);
            }

            return {
              CLAIMNUMBER: data?.CLAIMNUMBER || '',
              TYPEOFCLAIM: data?.TYPEOFCLAIM === 'PropertyClaim' ? 'Property Claim' : data?.TYPEOFCLAIM || '',
              SUBCATEGORY: data?.SUBCATEGORY || '', //NOT FOUND
              CONTACTNUMBER: data?.CONTACTNUMBER || '',
              ADDRESSOFACCIDENNT: data?.ADDRESSOFACCIDENNT || '',
              CASUALTY: data?.CASUALTY || '',
              CONDITIONOFTRUCK: data?.CONDITIONOFTRUCK || '',
              STATUS: data?.STATUS || '',
              CREATEDBY_ID: data?.CREATEDBY_ID || '',
              S_CREATEDDATE: data?.S_CREATEDDATE || '',
              SUMINSURED: data?.SUMINSURED || '',
              CAUSEOFLOSS: data?.CAUSEOFLOSS || '',
            };
          });

        // this.getAllIntimationRecordsData = resp.tuple;

        this.ClaimsIntimationData.total =
          this.getAllClaimsIntimationRecords.length;
        let approvedCount: number = 0;
        let rejectedCount: number = 0;
        let approvedSum: number = 0;
        let rejectedSum: number = 0;
        let TotalSum: number = 0;
        //   let TotalCount: number = 0;

        for (let i = 0; i < this.getAllClaimsIntimationRecords.length; i++) {
          const currentStatus = this.getAllClaimsIntimationRecords[i]?.STATUS;

          if (currentStatus && currentStatus === 'Approved') {
            approvedCount = approvedCount + 1;
            approvedSum =
              approvedSum +
              Number(this.getAllClaimsIntimationRecords[i]?.SUMINSURED || 0);
          } else if (currentStatus && currentStatus.includes('Rejected')) {
            rejectedCount = rejectedCount + 1;
            rejectedSum =
              rejectedSum +
              Number(this.getAllClaimsIntimationRecords[i]?.SUMINSURED || 0);
          }
          TotalSum =
            TotalSum +
            Number(this.getAllClaimsIntimationRecords[i]?.SUMINSURED || 0);
          //    TotalCount = TotalCount + 1;
        }

        //  this.PolicyDeclarationsData.total = TotalCount;
        this.ClaimsIntimationData.approved = approvedCount;
        this.ClaimsIntimationData.approvedSum = approvedSum;
        this.ClaimsIntimationData.rejected = rejectedCount;
        this.ClaimsIntimationData.rejectedSum = rejectedSum;
        this.ClaimsIntimationData.totalSum = TotalSum;
        this.ClaimsIntimationData.pending = Number(
          this.ClaimsIntimationData.total -
          (this.ClaimsIntimationData.approved +
            this.ClaimsIntimationData.rejected)
        );
        this.ClaimsIntimationData.pendingSum = Number(
          this.ClaimsIntimationData.totalSum -
          (this.ClaimsIntimationData.approvedSum +
            this.ClaimsIntimationData.rejectedSum)
        );
        this.buildSummaryCards();
        // this.dataTable();
      });
  }

  claimTypeWiseSummary: any[] = [];

  async getEachClaimIntimTypeWise() {
    const type_of_claims = [
      'PropertyClaim',
      'Domestic Transit Claim',
      'International Transit Claim',
      'Others',
    ];

    this.claimTypeWiseSummary = []; // Reset before populating

    for (let i = 0; i < type_of_claims.length; i++) {
      await this.getClaimIntimationChartsDataFxn(type_of_claims[i]);
    }

    // If needed, console log or use the result
    console.log(this.claimTypeWiseSummary);
    this.createChartsForPolicyIntimation(this.claimTypeWiseSummary);
  }

  getClaimIntimationChartsDataFxn(type_of_claim: string): Promise<void> {
    return this.hs
      .ajax(
        'Get_All_Claims_Data',
        'http://schemas.cordys.com/IPMSClaimsWSAppPackage',
        { type_of_claim: type_of_claim }
      )
      .then((resp: any) => {
        const tableName = this.myTableNames["ClaimIntimation"];
        const claimRecords = (resp.tuple || [])
          .map(
            (item: any) => item?.old?.[tableName]
          )
          .filter((data: any) => data?.STATUS)
          .map((data: any) => ({
            STATUS: data.STATUS,
          }));

        const total = claimRecords.length;
        let approved = 0;
        let rejected = 0;

        for (const record of claimRecords) {
          if (record.STATUS === 'Approved') {
            approved++;
          } else if (record.STATUS.includes('Rejected')) {
            rejected++;
          }
        }

        const type_of_claims = [
          'PropertyClaim',
          'Domestic Transit Claim',
          'International Transit Claim',
          'Others',
        ];

        let claimName = '';
        if (type_of_claim === 'PropertyClaim') {
          claimName = 'Property Claim ';
        }
        // else if(type_of_claim === 'Domestic Transit Claim'){
        //      claimName = 'Domestic Transit Claim '
        // }
        // else if(type_of_claim === 'PropertyClaim'){
        //      claimName = 'International Transit Claim '
        // }
        // else {
        //      claimName = 'Others '
        // }

        const summary = {
          type: type_of_claim === 'PropertyClaim' ? claimName : type_of_claim,
          approved,
          rejected,
          total,
          pending: total - (approved + rejected),
        };

        if (
          summary.approved == 0 &&
          summary.rejected == 0 &&
          summary.pending == 0
        ) {
        } else {
          this.claimTypeWiseSummary.push(summary);
        }
      });
  }

  createChartsForPolicyIntimation(claimTypeWiseSummary: any[]) {
    this.chartConfigs = claimTypeWiseSummary.map((item: any) => {
      const table = item;

      const category = table.type;
      const approved = parseInt(table.approved || '0', 10);
      const rejected = parseInt(table.rejected || '0', 10);
      const rest = parseInt(table.pending || '0', 10);

      const labels = ['Approved', 'Rejected', 'Pending'];
      const data = [approved, rejected, rest];

      return {
        category,
        ...this.createChartConfig(this.selectedChartType, labels, data),
      };
    });
  }

  chartsDataArray: any[] = [];
  // getChartsData(){
  //    this.hs
  //     .ajax(
  //       'Chart_data_tablewise',
  //       'http://schemas.cordys.com/MarutiWSAppServerPackage',
  //       {
  //         'tableName' : 'O3MSILIPMSPOLICYINTIMATION'
  //       }
  //     ).then((resp: any) => {
  //       this.chartsDataArray = resp?.tuple;

  //     });

  // }

  // chartConfigs: {
  //   category: string;
  //   chartData: ChartConfiguration<'pie'>['data'];
  //   chartOptions: ChartConfiguration<'pie'>['options'];
  // }[] = [];

  chartConfigs: {
    category: string;
    chartData: ChartConfiguration['data'];
    chartOptions: ChartConfiguration['options'];
    chartType: ChartType;
  }[] = [];
  selectedChartType: ChartType = 'pie';

  getChartsData(table: string) {
    this.hs
      .ajax(
        'Chart_data_tablewise',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {
          tableName: table,
        }
      )
      .then((resp: any) => {
        this.chartsDataArray = [];
        this.chartsDataArray = resp?.tuple || [];

        this.chartConfigs = this.chartsDataArray.map((item) => {
          const table = item.old.TABLE;

          const category = table.CATEGORY_NAME;
          const approved = parseInt(table.APPROVED_COUNT || '0', 10);
          const rejected = parseInt(table.REJECTED_COUNT || '0', 10);
          const rest = parseInt(table.REST_COUNT || '0', 10);

          const labels = ['Approved', 'Rejected', 'Pending'];
          const data = [approved, rejected, rest];

          return {
            category,
            ...this.createChartConfig(this.selectedChartType, labels, data),
          };
        });
      });
  }

  getPolicyUpdationChartsData() {
    this.hs
      .ajax(
        'Updation_chart_data',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {}
      )
      .then((resp: any) => {
        this.chartsDataArray = [];
        this.chartsDataArray = resp?.tuple || [];

        this.chartConfigs = this.chartsDataArray.map((item) => {
          const table = item.old.TABLE;

          const category = table.CATEGORY_NAME;
          const approved = parseInt(table.APPROVED_COUNT || '0', 10);
          const rejected = parseInt(table.REJECTED_COUNT || '0', 10);
          const rest = parseInt(table.REST_COUNT || '0', 10);

          const labels = ['Approved', 'Rejected', 'Pending'];
          const data = [approved, rejected, rest];

          return {
            category,
            ...this.createChartConfig(this.selectedChartType, labels, data),
          };
        });
      });
  }

  getPolicyDeclarationChartsData() {
    this.hs
      .ajax(
        'Declaration_Charts_Data',
        'http://schemas.cordys.com/IPMSDeclarationWSAppServerPackage',
        {}
      )
      .then((resp: any) => {
        this.chartsDataArray = [];
        this.chartsDataArray = this.ensureArray(resp.tuple);

        this.chartConfigs = this.chartsDataArray.map((item) => {
          const table = item.old.TABLE;

          const category = table.CATEGORY_NAME;
          const approved = parseInt(table.APPROVED_COUNT || '0', 10);
          const rejected = parseInt(table.REJECTED_COUNT || '0', 10);
          const rest = parseInt(table.REST_COUNT || '0', 10);

          const labels = ['Approved', 'Rejected', 'Pending'];
          const data = [approved, rejected, rest];

          return {
            category,
            ...this.createChartConfig(this.selectedChartType, labels, data),
          };
        });
      });
  }

  onChartTypeChange() {
    // Only update the chart type (not data)
    this.chartConfigs = this.chartConfigs.map((config) => ({
      ...config,
      chartType: this.selectedChartType,
    }));
  }

  // dataTable() {
  //   // Update dtOptions with the loaded data
  //   this.dtOptions = {
  //     ...this.dtOptions,
  //     data: this.getAllIntimationRecordsData,
  //   };

  //   // Trigger the DataTable to reinitialize with new data
  //   this.dtTrigger.next(null);
  // }

  //   dataTable() {
  //     if (
  //       this.getAllIntimationRecordsData &&
  //       this.getAllIntimationRecordsData.length > 0
  //     ) {
  //       if (this.dtElement && this.dtElement.dtInstance) {
  //         this.dtElement.dtInstance.then((dtInstance: DataTables.Api) => {
  //           dtInstance.destroy();
  //         });
  //       }

  //       this.dtOptions = {
  //   pagingType: 'full',
  //   pageLength: 5,
  //   lengthMenu: [5, 10, 15, 20],
  //   processing: false,
  //   responsive: true,
  //   ordering: false,
  //   language: {
  //     emptyTable: 'No data available in table',
  //   },
  //   columnDefs: [{ targets: '_all', className: 'dt-head-center' }],
  //   data: this.getAllIntimationRecordsData,
  //   rowCallback: (row: Node, data: any[] | Object, index: number) => row,
  //   columns: [
  //     { title: 'Request ID', data: 'REQUESTID' },
  //     { title: 'Type of Request', data: 'TYPEOFREQUEST' },
  //     { title: 'Total Sum Insured', data: 'TOTALSUMINSURED' },
  //     { title: 'Description', data: 'DESCRIPTION' },
  //     { title: 'Status', data: 'STATUS' },
  //     { title: 'Policy Mapped', data: 'POLICYMAPPED' },
  //     { title: 'Category', data: 'CATEGORY' },
  //     { title: 'Subcategory', data: 'SUBCATEGORY' },
  //     { title: 'Department', data: 'DEPARTMENT' },
  //     { title: 'Updated Department', data: 'UPDATEDDEPARTMENT' },
  //   ],
  // };

  //       // Trigger the DataTable after a small delay to ensure DOM is ready
  //       setTimeout(() => {
  //         this.dtTrigger.next(null);
  //       }, 100);
  //     }
  //   }

  // dataTable() {
  //   this.dtOptions = {
  //     pagingType: 'full',
  //     pageLength: 5,
  //     serverSide: true,
  //     processing: true,
  //     responsive: true,
  //     ordering: false,
  //     language: {
  //       emptyTable: 'No data available in table',
  //     },
  //     ajax: (dataTablesParameters: any, callback) => {
  //       this.hs
  //         .ajax(
  //           'Get_All_Intimation_Data',
  //           'http://schemas.cordys.com/MarutiWSAppServerPackage',
  //           {
  //             draw: dataTablesParameters.draw,
  //             start: dataTablesParameters.start,
  //             length: dataTablesParameters.length,
  //             periodType: !this.useCustomDate ? this.selectPeriod : '',
  //             status:
  //               this.typeChangeSelect === 'Status' ? this.selectStatus : '',
  //             mapped:
  //               this.typeChangeSelect === 'Mapping' ? this.selectMapping : '',
  //             from_date: this.useCustomDate
  //               ? this.formatDateToCustom(new Date(this.fromDate))
  //               : '',
  //             to_date: this.useCustomDate
  //               ? this.formatDateToCustom(new Date(this.toDate))
  //               : '',
  //           }
  //         )
  //         .then((resp: any) => {
  //           const mappedData = (resp.tuple || []).map((item: any) => {
  //             const data = item?.old?.O3MSILIPMSPOLICYINTIMATION || {};
  //             return {
  //               REQUESTID: data?.REQUESTID || '',
  //               TYPEOFREQUEST: data?.TYPEOFREQUEST || '',
  //               TOTALSUMINSURED: data?.TOTALSUMINSURED || '',
  //               DESCRIPTION: data?.DESCRIPTION || '',
  //               STATUS: data?.STATUS || '',
  //               POLICYMAPPED: data?.ISUSED || '',
  //               CATEGORY: data?.CATEGORY || '',
  //               SUBCATEGORY: data?.SUBCATEGORY || '',
  //               DEPARTMENT: data?.DEPARTMENT || '',
  //               UPDATEDDEPARTMENT: data?.UPDATEDDEPARTMENT || '',
  //             };
  //           });

  //           callback({
  //             data: mappedData,
  //             draw: dataTablesParameters.draw,
  //             recordsTotal: mappedData.length, // replace if server gives total
  //             recordsFiltered: mappedData.length,
  //           });
  //         });
  //     },
  //     columns: [
  //       { title: 'Request ID', data: 'REQUESTID' },
  //       { title: 'Type of Request', data: 'TYPEOFREQUEST' },
  //       { title: 'Total Sum Insured', data: 'TOTALSUMINSURED' },
  //       { title: 'Description', data: 'DESCRIPTION' },
  //       { title: 'Status', data: 'STATUS' },
  //       { title: 'Policy Mapped', data: 'POLICYMAPPED' },
  //       { title: 'Category', data: 'CATEGORY' },
  //       { title: 'Subcategory', data: 'SUBCATEGORY' },
  //       { title: 'Department', data: 'DEPARTMENT' },
  //       { title: 'Updated Department', data: 'UPDATEDDEPARTMENT' },
  //     ],
  //   };
  // }

  policyIntimationDataTable: any = [];
  setupDataTable() {
    this.dtOptions = {
      pagingType: 'full',
      pageLength: 5,
      lengthMenu: [5, 10, 15, 20],
      processing: false,
      // serverSide: true,
      responsive: true,
      ordering: false,
      language: {
        emptyTable: 'No data available in table',
      },
      ajax: (dataTablesParameters: any, callback : any) => {
        this.hs
          .ajax(
            'Get_All_Intimation_Data',
            'http://schemas.cordys.com/MarutiWSAppServerPackage',
            {
              // periodType: !this.useCustomDate ? this.selectPeriod : '',
              // status:
              //   this.typeChangeSelect === 'Status' ? this.selectStatus : '',
              // mapped:
              //   this.typeChangeSelect === 'Mapping' ? this.selectMapping : '',
              // from_date: this.useCustomDate
              //   ? this.formatDateToCustom(new Date(this.fromDate))
              //   : '',
              // to_date: this.useCustomDate
              //   ? this.formatDateToCustom(new Date(this.toDate))
              //   : '',
            }
          )
          .then((resp: any) => {
            const tableName = this.myTableNames["Intimation"];
            const mappedData = this.ensureArray(resp.tuple).map((item: any) => {
              const data = item?.old?.[tableName] || {};
              return {
                REQUESTID: data?.REQUESTID || '',
                TYPEOFREQUEST: data?.TYPEOFREQUEST || '',
                TOTALSUMINSURED: data?.TOTALSUMINSURED || '',
                DESCRIPTION: data?.DESCRIPTION || '',
                STATUS: data?.STATUS || '',
                POLICYMAPPED: data?.ISUSED || '',
                CATEGORY: data?.CATEGORY || '',
                SUBCATEGORY: data?.SUBCATEGORY || '',
                DEPARTMENT: data?.DEPARTMENT || '',
                UPDATEDDEPARTMENT: data?.UPDATEDDEPARTMENT || '',
              };
            });
            this.policyIntimationDataTable = mappedData;

            callback({
              data: mappedData,
              recordsTotal: mappedData.length,
              recordsFiltered: mappedData.length,
            });
          });
      },
      columns: [
        { title: 'Request ID', data: 'REQUESTID' },
        { title: 'Type of Request', data: 'TYPEOFREQUEST' },
        { title: 'Total Sum Insured', data: 'TOTALSUMINSURED' },
        { title: 'Description', data: 'DESCRIPTION' },
        {
          title: 'Status',
          data: 'STATUS',
          render: function (data : any, type : any, row : any) {
            let badgeClass = '';
            let badgeText = '';

            if (data === 'Approved') {
              badgeClass = 'badge text-bg-success';
              badgeText = 'Approved';
            } else if (data.toLowerCase().includes('rejected')) {
              badgeClass = 'badge text-bg-danger';
              badgeText = data;
            } else {
              badgeClass = 'badge text-bg-warning';
              badgeText = data;
            }

            return `<span class="${badgeClass}">${badgeText}</span>`;
          },
        },
        { title: 'Policy Mapped', data: 'POLICYMAPPED' },
        { title: 'Category', data: 'CATEGORY' },
        { title: 'Subcategory', data: 'SUBCATEGORY' },
        { title: 'Department', data: 'DEPARTMENT' },
        { title: 'Updated Department', data: 'UPDATEDDEPARTMENT' },
      ],
    };
  }

  policyRegistrationDataTable: any = [];
  setupDataTableForPolicyRegistration() {
    this.dtOptions2 = {
      pagingType: 'full',
      pageLength: 5,
      lengthMenu: [5, 10, 15, 20],
      processing: false,
      // serverSide: true,
      responsive: true,
      ordering: false,
      language: {
        emptyTable: 'No data available in table',
      },
      ajax: (dataTablesParameters: any, callback:any) => {
        this.hs
          .ajax(
            'Get_All_Registration_Data',
            'http://schemas.cordys.com/MarutiWSAppServerPackage',
            {
              // periodType: !this.useCustomDate ? this.selectPeriod : '',
              // status:
              //   this.typeChangeSelect === 'Status' ? this.selectStatus : '',
              // from_date: this.useCustomDate
              //   ? this.formatDateToCustom(new Date(this.fromDate))
              //   : '',
              // to_date: this.useCustomDate
              //   ? this.formatDateToCustom(new Date(this.toDate))
              //   : '',
            }
          )
          .then((resp: any) => {
            const tableName = this.myTableNames["Registration"];
            const mappedData = this.ensureArray(resp.tuple)
              .filter(
                (item: any) => item?.old?.[tableName]?.STATUS
              )
              .map((item: any) => {
                const data = item?.old?.[tableName] || {};
                if (data?.POLICYNUMBER) {
                  this.policyNumbersArray.add(data.POLICYNUMBER);
                }
                if (data?.VENDORNAME) {
                  this.vendorNamesArray.add(data.VENDORNAME);
                }
                return {
                  POLICYNUMBER: data?.POLICYNUMBER || '',
                  REGISTRATION_CATEGORY: data?.REGISTRATION_CATEGORY || '',
                  REGISTRATION_SUBCATEGORY:
                    data?.REGISTRATION_SUBCATEGORY || '',
                  POLICYSTARTDATE: data?.POLICYSTARTDATE || '',
                  POLICYENDDATE: data?.POLICYENDDATE || '',
                  SUMINSURED: data?.SUMINSURED || '',
                  INSUREDNAME: data?.INSUREDNAME || '',
                  PREMIUM: data?.PREMIUM || '',
                  S_CREATEDDATE: data?.S_CREATEDDATE || '',
                  CreatedBy: '',
                  DYNAMICFINANCIALYEAR: data?.DYNAMICFINANCIALYEAR || '',
                  STATUS: data?.STATUS || '',
                };
              });
            this.policyRegistrationDataTable = [];
            this.policyRegistrationDataTable = mappedData;

            callback({
              data: mappedData,
              recordsTotal: mappedData.length,
              recordsFiltered: mappedData.length,
            });
          });
      },
      columns: [
        { title: 'Policy Number', data: 'POLICYNUMBER' },
        { title: 'Category', data: 'REGISTRATION_CATEGORY' },
        { title: 'Subcategory', data: 'REGISTRATION_SUBCATEGORY' },
        {
          title: 'Policy Start Date',
          data: 'POLICYSTARTDATE',
          render: (data:any) => this.formatDateToCustom(new Date(data)),
        },
        {
          title: 'Policy End Date',
          data: 'POLICYENDDATE',
          render: (data) => this.formatDateToCustom(new Date(data)),
        },
        { title: 'Sum Insured', data: 'SUMINSURED' },
        { title: 'Insured Name', data: 'INSUREDNAME' },
        { title: 'Premium', data: 'PREMIUM' },
        {
          title: 'Created On',
          data: 'S_CREATEDDATE',
          render: (data) => this.formatDateToCustom(new Date(data)),
        },
        { title: 'Created By', data: 'CreatedBy' },
        { title: 'Financial Year', data: 'DYNAMICFINANCIALYEAR' },
        {
          title: 'Status',
          data: 'STATUS',
          render: function (data, type, row) {
            let badgeClass = '';
            let badgeText = '';

            if (data === 'Approved') {
              badgeClass = 'badge text-bg-success';
              badgeText = 'Approved';
            } else if (data.toLowerCase().includes('rejected')) {
              badgeClass = 'badge text-bg-danger';
              badgeText = 'Rejected';
            } else {
              badgeClass = 'badge text-bg-warning';
              badgeText = data;
            }

            return `<span class="${badgeClass}">${badgeText}</span>`;
          },
        },
      ],
    };
  }

  policyUpdationDataTable: any = [];
  setupDataTableForPolicyUpdation() {
    this.dtOptions3 = {
      pagingType: 'full',
      pageLength: 5,
      lengthMenu: [5, 10, 15, 20],
      processing: false,
      // serverSide: true,
      responsive: true,
      ordering: false,
      language: {
        emptyTable: 'No data available in table',
      },
      ajax: (dataTablesParameters: any, callback) => {
        this.hs
          .ajax(
            'Get_All_Updation_Data',
            'http://schemas.cordys.com/MarutiWSAppServerPackage',
            {}
          )
          .then((resp: any) => {
            const tableName = this.myTableNames["Updation"];
            const mappedData = this.ensureArray(resp.tuple)
              .filter(
                (item: any) => item?.old?.[tableName]?.STATUS
              )
              .map((item: any) => {
                const data = item?.old?.[tableName] || {};
                return {
                  ENDORSEMENTNUMBER: data?.ENDORSEMENTNUMBER || '',
                  POLICYNUMBER: data?.POLICYNUMBER || '', //not found
                  REGISTRATION_CATEGORY: data?.REGISTRATION_CATEGORY || '',
                  REGISTRATION_SUBCATEGORY:
                    data?.REGISTRATION_SUBCATEGORY || '',
                  STATUS: data?.STATUS || '',
                  UPDATIONDATE: data?.UPDATIONDATE || '',
                  S_CREATEDDATE: data?.S_CREATEDDATE || '',
                  USERID: data?.USERDN.split(',')[0].split('=')[1] || '',
                  //   TOTALSUMINSURED: data?.TOTALSUMINSURED || '',
                };
              });
            this.policyUpdationDataTable = [];
            this.policyUpdationDataTable = mappedData;

            callback({
              data: mappedData,
              recordsTotal: mappedData.length,
              recordsFiltered: mappedData.length,
            });
          });
      },
      columns: [
        { title: 'Endorsement Number', data: 'ENDORSEMENTNUMBER' },
        { title: 'Policy Number', data: 'POLICYNUMBER' },
        { title: 'Category', data: 'REGISTRATION_CATEGORY' },
        { title: 'Subcategory', data: 'REGISTRATION_SUBCATEGORY' },
        {
          title: 'Status',
          data: 'STATUS',
          render: function (data, type, row) {
            let badgeClass = '';
            let badgeText = '';

            if (data === 'Approved') {
              badgeClass = 'badge text-bg-success';
              badgeText = 'Approved';
            } else if (data.toLowerCase().includes('rejected')) {
              badgeClass = 'badge text-bg-danger';
              badgeText = 'Rejected';
            } else {
              badgeClass = 'badge text-bg-warning';
              badgeText = data;
            }

            return `<span class="${badgeClass}">${badgeText}</span>`;
          },
        },
        {
          title: 'Updation Date',
          data: 'UPDATIONDATE',
          render: (data) => this.formatDateToCustom(new Date(data)),
        },
        {
          title: 'Created Date',
          data: 'S_CREATEDDATE',
          render: (data) => this.formatDateToCustom(new Date(data)),
        },
        { title: 'User ID', data: 'USERID' },
      ],
    };
  }

  policyDeclarationsDataTable: any = [];
  setupDataTableForPolicyDeclarations() {
    this.dtOptions4 = {
      pagingType: 'full',
      pageLength: 5,
      lengthMenu: [5, 10, 15, 20],
      processing: false,
      // serverSide: true,
      responsive: true,
      ordering: false,
      language: {
        emptyTable: 'No data available in table',
      },
      ajax: (dataTablesParameters: any, callback) => {
        this.hs
          .ajax(
            'GET_ALL_DECLARATIONS_DATA',
            'http://schemas.cordys.com/MarutiWSAppServerPackage',
            {}
          )
          .then((resp: any) => {
            const tableName = this.myTableNames["Declaration"];
            const mappedData = this.ensureArray(resp.tuple)
              .filter(
                (item: any) =>
                  item?.old?.[tableName]
                    ?.STATUS
              )
              .map((item: any) => {
                const data =
                  item?.old?.[tableName] || {};
                return {
                  DECLARATIONID: data?.DECLARATIONID || '',
                  DECLARATIONFOR: data?.DECLARATIONFOR || '',
                  DECLARATIONTYPE: data?.DECLARATIONTYPE || '',
                  MONTH: data?.MONTH || '',
                  DECLAREDVALUE: data?.DECLAREDVALUE || '',
                  DESCRIPTION: data?.DESCRIPTION || '',
                  CREATEDBY_ID: data?.CREATEDBY_ID || '',
                  S_CREATEDDATE: data?.S_CREATEDDATE || '',
                  STATUS: data?.STATUS || '',
                };
              });
            this.policyDeclarationsDataTable = [];
            this.policyDeclarationsDataTable = mappedData;

            callback({
              data: mappedData,
              recordsTotal: mappedData.length,
              recordsFiltered: mappedData.length,
            });
          });
      },
      columns: [
        { title: 'Declaration ID', data: 'DECLARATIONID' },
        { title: 'Declaration For', data: 'DECLARATIONFOR' },
        { title: 'Declaration Type', data: 'DECLARATIONTYPE' },
        { title: 'Month', data: 'MONTH' },
        { title: 'Declared Value', data: 'DECLAREDVALUE' },
        { title: 'Description', data: 'DESCRIPTION' },
        { title: 'Created By', data: 'CREATEDBY_ID' },
        {
          title: 'Created On Date',
          data: 'S_CREATEDDATE',
          render: (data) => this.formatDateToCustom(new Date(data)),
        },
        {
          title: 'Status',
          data: 'STATUS',
          render: function (data, type, row) {
            let badgeClass = '';
            let badgeText = '';

            if (data === 'Approved') {
              badgeClass = 'badge text-bg-success';
              badgeText = 'Approved';
            } else if (data.toLowerCase().includes('rejected')) {
              badgeClass = 'badge text-bg-danger';
              badgeText = 'Rejected';
            } else {
              badgeClass = 'badge text-bg-warning';
              badgeText = data;
            }

            return `<span class="${badgeClass}">${badgeText}</span>`;
          },
        },
      ],
    };
  }

  claimsIntimationDataTable: any = [];
  setupDataTableForClaimsIntimation() {
    this.dtOptions5 = {
      pagingType: 'full',
      pageLength: 5,
      lengthMenu: [5, 10, 15, 20],
      processing: false,
      responsive: true,
      ordering: false,
      language: {
        emptyTable: 'No data available in table',
      },
      ajax: (dataTablesParameters: any, callback) => {
        this.hs
          .ajax(
            'Get_All_Claims_Data',
            'http://schemas.cordys.com/IPMSClaimsWSAppPackage',
            {}
          )
          .then((resp: any) => {
            const tableName = this.myTableNames["ClaimIntimation"];
            const mappedData = this.ensureArray(resp.tuple)
              .filter(
                (item: any) =>
                  item?.old?.[tableName]?.STATUS
              )
              .map((item: any) => {
                const data =
                  item?.old?.[tableName] || {};

                if (data?.POLICYNUMBER) {
                  this.claimsDistinctPolicyNumbers.add(data.POLICYNUMBER);
                }

                return {
                  CLAIMNUMBER: data?.CLAIMNUMBER || '',
                  TYPEOFCLAIM: data?.TYPEOFCLAIM === 'PropertyClaim' ? 'Property Claim' : data?.TYPEOFCLAIM || '',
                  SUBCATEGORY: data?.SUBCATEGORY || '', //NOT FOUND
                  CONTACTNUMBER: data?.CONTACTNUMBER || '',
                  ADDRESSOFACCIDENNT: data?.ADDRESSOFACCIDENNT || '',
                  CASUALTY: data?.CASUALTY || '',
                  CONDITIONOFTRUCK: data?.CONDITIONOFTRUCK || '',
                  CAUSEOFLOSS: data?.CAUSEOFLOSS || '',
                  SUMINSURED: data?.SUMINSURED || '',
                  STATUS: data?.STATUS || '',
                  CREATEDBY_ID: data?.CREATEDBY_ID || '',
                  S_CREATEDDATE: data?.S_CREATEDDATE || '',
                };
              });
            this.claimsIntimationDataTable = [];
            this.claimsIntimationDataTable = mappedData;

            callback({
              data: mappedData,
              recordsTotal: mappedData.length,
              recordsFiltered: mappedData.length,
            });
          });
      },
      columns: [
        { title: 'Claim Number', data: 'CLAIMNUMBER' },
        { title: 'Type Of Claim', data: 'TYPEOFCLAIM' },
        { title: 'Sub Category', data: 'SUBCATEGORY' },
        { title: 'Contact Number', data: 'CONTACTNUMBER' },
        { title: 'Address Of Loss Location', data: 'ADDRESSOFACCIDENNT' },
        { title: 'Casualty', data: 'CASUALTY' },
        { title: 'Condition Of Truck', data: 'CONDITIONOFTRUCK' },
        { title: 'Cause Of Loss', data: 'CAUSEOFLOSS' },
        { title: 'Sum Insured', data: 'SUMINSURED' },
        {
          title: 'Status',
          data: 'STATUS',
          render: function (data, type, row) {
            let badgeClass = '';
            let badgeText = '';

            if (data === 'Approved') {
              badgeClass = 'badge text-bg-success';
              badgeText = 'Approved';
            } else if (data.toLowerCase().includes('rejected')) {
              badgeClass = 'badge text-bg-danger';
              badgeText = 'Rejected';
            } else {
              badgeClass = 'badge text-bg-warning';
              badgeText = data;
            }

            return `<span class="${badgeClass}">${badgeText}</span>`;
          },
        },
        { title: 'Created By', data: 'CREATEDBY_ID' },
        {
          title: 'Created On Date',
          data: 'S_CREATEDDATE',
          render: (data) => this.formatDateToCustom(new Date(data)),
        },
      ],
    };
  }

  summaryCards: any[] = [];

  buildSummaryCards() {
    this.summaryCards = [
      {
        icon: 'bi bi-file-earmark',
        title: 'Policy Intimation',
        total: this.PolicyIntimationData.total,
        leftLabel: 'Approved',
        leftValue: this.PolicyIntimationData.approved,
        rightLabel: 'Inprogress',
        rightValue: this.PolicyIntimationData.pending,
        modalTarget: '#detailsModal',
        cardHeaderBackground: '#ee3d8b',
      },
      {
        icon: 'bi bi-file-earmark-text',
        title: 'Policy Registrations',
        total: this.PolicyRegistrationData.total,
        leftLabel: 'Approved',
        leftValue: this.PolicyRegistrationData.approved,
        rightLabel: 'Inprogress',
        rightValue: this.PolicyRegistrationData.pending,
        cardHeaderBackground: '#ff9900',
      },
      {
        icon: 'bi bi-arrow-repeat',
        title: 'Policy Updation',
        total: this.PolicyUpdationData.total,
        leftLabel: 'Approved',
        leftValue: this.PolicyUpdationData.approved,
        rightLabel: 'Pending',
        rightValue: this.PolicyUpdationData.pending,
        cardHeaderBackground: '#00aa40',
      },
      {
        icon: 'bi bi-signpost',
        title: 'Claims Intimation',
        total: this.ClaimsIntimationData.total,
        leftLabel: 'Approved',
        leftValue: this.ClaimsIntimationData.approved,
        rightLabel: 'Pending',
        rightValue: this.ClaimsIntimationData.pending,
        cardHeaderBackground: '#730781',
      },
      {
        icon: 'bi bi-file-earmark-medical',
        title: 'Policy Declarations',
        total: this.PolicyDeclarationsData.total,
        leftLabel: 'Approved',
        leftValue: this.PolicyDeclarationsData.approved,
        rightLabel: 'Pending',
        rightValue: this.PolicyDeclarationsData.pending,
        cardHeaderBackground: '#019690',
      },
    ];
  }

  selectedCardIndex: number | null = null;
  showDataTable: boolean = false;
  showPolRegDataTable: boolean = false;
  showPolUpdationDataTable: boolean = false;
  showPolDeclarationsDataTable: boolean = false;
  showClaimsIntimationDataTable: boolean = false;

  // toggleCardSelection(index: number, title: string) {
  //   if (title === 'Policy Intimation') {
  //     this.selectedCardIndex = this.selectedCardIndex === index ? null : index;
  //     if (!this.showDataTable) {
  //       this.showDataTable = true;
  //       this.dtTrigger = new Subject<any>();
  //       this.dataTable();
  //       this.getChartsData('O3MSILIPMSPOLICYINTIMATION');
  //     } else {
  //       this.showDataTable = false;
  //       this.dtTrigger.unsubscribe();
  //     }
  //   } else if (title === 'Policy Registrations') {
  //     this.selectedCardIndex = this.selectedCardIndex === index ? null : index;
  //     if (!this.showPolRegDataTable) {
  //       this.showPolRegDataTable = true;
  //   //    this.dtTrigger = new Subject<any>();
  //   //    this.dataTable();
  //       this.getChartsData('O3MSILIPMSPOLICYREGISTRATION');
  //     } else {
  //       this.showPolRegDataTable = false;
  //    //   this.dtTrigger.unsubscribe();
  //     }
  //   }
  // }

  //   toggleCardSelection(index: number, title: string) {
  //   const isSameCard = this.selectedCardIndex === index;

  //   // Toggle selection
  //   this.selectedCardIndex = isSameCard ? null : index;

  //   // Reset both tables first
  //   this.showDataTable = false;
  //   this.showPolRegDataTable = false;

  //   if (!isSameCard) {
  //     if (title === 'Policy Intimation') {
  //       this.showDataTable = true;
  //       this.dtTrigger = new Subject<any>();
  //       this.dataTable();
  //       this.getChartsData('O3MSILIPMSPOLICYINTIMATION');

  //     } else if (title === 'Policy Registrations') {
  //       this.showPolRegDataTable = true;
  //       this.getChartsData('O3MSILIPMSPOLICYREGISTRATION');
  //     }
  //   } else {
  //     // If deselected, optionally clean up datatable triggers
  //     if (title === 'Policy Intimation' || title === 'Policy Registrations') {
  //       if (this.dtTrigger) {
  //         this.dtTrigger.unsubscribe();
  //       }
  //     }
  //   }
  // }

  currentCard: string = '';
  toggleCardSelection(index: number, title: string) {
    const isSameCard = this.selectedCardIndex === index;
    this.selectedCardIndex = isSameCard ? null : index;
    this.currentCard = title;

    // Reset tables
    this.showDataTable = false;
    this.showPolRegDataTable = false;
    this.showPolUpdationDataTable = false;
    this.showPolDeclarationsDataTable = false;
    this.showClaimsIntimationDataTable = false;

    // Destroy old table if exists
    if ($.fn.DataTable.isDataTable('#tableData1')) {
      $('#tableData1').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData2')) {
      $('#tableData2').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData3')) {
      $('#tableData3').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData4')) {
      $('#tableData4').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData5')) {
      $('#tableData5').DataTable().clear().destroy();
    }

    if (!isSameCard && title === 'Policy Intimation') {
      // Step 1: Setup dtOptions FIRST
      this.setupDataTable();
      const tableName = this.myTableNames["Intimation"];

      // Step 2: Then show the table
      setTimeout(() => {
        this.showDataTable = true;
        this.getChartsData(tableName);
      }, 0);
    }

    if (!isSameCard && title === 'Policy Registrations') {
      this.setupDataTableForPolicyRegistration();
      const tableName = this.myTableNames["Registration"];

      setTimeout(() => {
        this.showPolRegDataTable = true;
        this.getChartsData(tableName);
        this.getEachExpiryRecordData();
      }, 0);
    }

    if (!isSameCard && title === 'Policy Updation') {
      this.setupDataTableForPolicyUpdation();

      setTimeout(() => {
        this.showPolUpdationDataTable = true;
        this.getPolicyUpdationChartsData();
      }, 0);
    }
    if (!isSameCard && title === 'Policy Declarations') {
      this.setupDataTableForPolicyDeclarations();

      setTimeout(() => {
        this.showPolDeclarationsDataTable = true;
        this.getPolicyDeclarationChartsData();
      }, 0);
    }
    if (!isSameCard && title === 'Claims Intimation') {
      this.setupDataTableForClaimsIntimation();

      setTimeout(() => {
        this.showClaimsIntimationDataTable = true;
        this.getEachClaimIntimTypeWise();
      }, 0);
    }
  }

  // claimsPieLabels = ['Approved', 'Rejected', 'Pending'];
  // claimsPieValues = [34, 26, 40];

  // claimsPieData!: ChartConfiguration<'pie'>['data'];
  // pieChartOptions!: ChartConfiguration<'pie'>['options'];
  // createPieChartConfig(
  //   labels: string[],
  //   data: number[],
  //   colors: string[] = ['#00aa40', '#ef4444', '#facc15']
  // ): {
  //   chartData: ChartConfiguration<'pie'>['data'];
  //   chartOptions: ChartConfiguration<'pie'>['options'];
  // } {
  //   return {
  //     chartData: {
  //       labels: labels,
  //       datasets: [
  //         {
  //           data: data,
  //           backgroundColor: colors,
  //         },
  //       ],
  //     },
  //     chartOptions: {
  //       responsive: true,
  //       plugins: {
  //         legend: {
  //           position: 'bottom',
  //           labels: {
  //             font: {
  //               family: 'Arial',
  //               size: 14,
  //               weight: 'bold',
  //             },
  //             color: '#4B5563',
  //             padding: 5,
  //             usePointStyle: true,
  //             pointStyle: 'rectRounded',
  //           },
  //         },
  //       },
  //     },
  //   };
  // }

  createChartConfig(
    type: ChartType,
    labels: string[],
    data: number[],
    colors: string[] = ['#00aa40', '#ef4444', '#facc15']
  ): {
    chartData: ChartConfiguration['data'];
    chartOptions: ChartConfiguration['options'];
    chartType: ChartType;
  } {
    return {
      chartData: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: colors,
            label: 'Count',
          },
        ],
      },
      chartOptions: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: {
                family: 'Arial',
                size: 14,
                weight: 'bold',
              },
              color: '#4B5563',
              usePointStyle: true,
              pointStyle: 'rectRounded',
            },
          },
        },
      },
      chartType: type,
    };
  }

  filterPopup: string = 'none';

  openFilterPopup() {
    this.filterPopup = 'block';
  }

  closeFilterPopup() {
    this.filterPopup = 'none';
  }

  displayStatusSelect: boolean = false;
  displayYesNoSelect: boolean = false;
  typeChangeSelect: string = '';
  displayTypeSelect: boolean = false;

  TypeChange(event: any) {
    const selectedValue = event.target.value;
    console.log('Selected Type:', selectedValue);
    if (selectedValue === 'Status') {
      this.displayStatusSelect = true;
      this.displayYesNoSelect = false;
    } else if (selectedValue === 'Mapping') {
      this.displayStatusSelect = false;
      this.displayYesNoSelect = true;
    } else {
      this.displayStatusSelect = false;
      this.displayYesNoSelect = false;
    }
  }

  periodChange(event: any) {
    const input = event.target.value;
    if (input) {
      this.displayTypeSelect = true;
    } else if (!input) {
      this.displayTypeSelect = false;
      this.displayStatusSelect = false;
      this.displayYesNoSelect = false;
      this.typeChangeSelect = '';
      this.selectStatus = '';
      this.selectMapping = '';
    }
  }

  periodChangePolReg(event: any) {
    const input = event.target.value;
    if (input) {
      this.displayStatusSelect = true;
    } else if (!input) {
      this.displayStatusSelect = false;
      this.selectStatus = '';
    }
  }

  selectedMode: string = 'period';

  onRadioChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.selectedMode = input.value;
    console.log('Selected Mode:', this.selectedMode);

    if (this.selectedMode === 'period') {
      this.fromDate = '';
      this.toDate = '';
    } else if (this.selectedMode === 'dates') {
      this.selectPeriod = '';
    }
  }

  fromDate: string = '';
  toDate: string = '';
  selectPeriod: string = '';
  selectStatus: string = '';
  selectMapping: string = '';
  useCustomDate: boolean = false;
  typeOfClaim: string = '';
  causeOfLoss: string = '';
  policyNumber: string = '';
  policyNumberOfClaims: string = '';
  vendorName: string = '';

  onDateChange() {
    console.log('From:', this.fromDate, 'To:', this.toDate);
  }

  onSelectPeriodChange() {
    console.log('Selected Period:', this.selectPeriod);
  }

  onSelectStatusChange() {
    console.log('Selected Status:', this.selectStatus);
  }

  OnCustomSelectChange(event: Event) {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox?.checked) {
      this.displayTypeSelect = true;
      this.selectPeriod = '';
    } else {
      this.displayTypeSelect = false;
      this.displayStatusSelect = false;
      this.displayYesNoSelect = false;
      this.typeChangeSelect = '';
      this.selectStatus = '';
      this.selectMapping = '';
    }
  }
  OnCustomSelectChangeRegistration(event: Event) {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox?.checked) {
      this.displayStatusSelect = true;
      this.selectPeriod = '';
    } else {
      this.displayStatusSelect = false;
      this.selectStatus = '';
    }
  }

  excelData: any = [];
  // //downloadReport() {
  //   this.hs
  //       .ajax(
  //         'Get_All_Intimation_Data',
  //         'http://schemas.cordys.com/MarutiWSAppServerPackage',
  //         {
  //           periodType: !this.useCustomDate ? this.selectPeriod : '',
  //           status: this.typeChangeSelect === 'Status' ? this.selectStatus : '',
  //           mapped: this.typeChangeSelect === 'Mapping' ? this.selectMapping : '',
  //           from_date: this.useCustomDate ? this.formatDateToCustom(new Date(this.fromDate)) : '',
  //           to_date: this.useCustomDate ? this.formatDateToCustom(new Date(this.toDate)) : '',
  //         }
  //       )
  //       .then((resp: any) => {
  //         console.log(resp.tuple);
  //         this.excelData = (resp.tuple || [])
  //           .map((item: any) => {
  //             const data = item?.old?.O3MSILIPMSPOLICYINTIMATION || {};
  //             return {
  //               REQUESTID: data?.REQUESTID || '',
  //               TYPEOFREQUEST: data?.TYPEOFREQUEST || '',
  //               TOTALSUMINSURED: data?.TOTALSUMINSURED || '',
  //               DESCRIPTION: data?.DESCRIPTION || '',
  //               STATUS: data?.STATUS || '',
  //               POLICYMAPPED: data?.ISUSED || '',
  //               CATEGORY: data?.CATEGORY || '',
  //               SUBCATEGORY: data?.SUBCATEGORY || '',
  //               DEPARTMENT: data?.DEPARTMENT || '',
  //               UPDATEDDEPARTMENT: data?.UPDATEDDEPARTMENT || '',
  //             };
  //           });
  //           console.log(this.excelData);
  //           this.exportToExcel();
  //       });

  // }

  downloadReport() {
    this.hs.start();
    this.hs
      .ajax(
        'Get_All_Intimation_Data',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {
          periodType: !this.useCustomDate ? this.selectPeriod : '',
          status: this.typeChangeSelect === 'Status' ? this.selectStatus : '',
          mapped: this.typeChangeSelect === 'Mapping' ? this.selectMapping : '',
          from_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.fromDate))
            : '',
          to_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.toDate))
            : '',
        }
      )
      .then((resp: any) => {
        this.hs.stop();
        // this.policyIntimationDataTable = [];
        const tableName = this.myTableNames["Intimation"];
        this.policyIntimationDataTable = ([] as any[])
          .concat(resp.tuple || [])
          .map((item: any) => {
            const data = item?.old?.[tableName] || {};
            return {
              REQUESTID: data?.REQUESTID || '',
              TYPEOFREQUEST: data?.TYPEOFREQUEST || '',
              TOTALSUMINSURED: data?.TOTALSUMINSURED || '',
              DESCRIPTION: data?.DESCRIPTION || '',
              STATUS: data?.STATUS || '',
              POLICYMAPPED: data?.ISUSED || '',
              CATEGORY: data?.CATEGORY || '',
              SUBCATEGORY: data?.SUBCATEGORY || '',
              DEPARTMENT: data?.DEPARTMENT || '',
              UPDATEDDEPARTMENT: data?.UPDATEDDEPARTMENT || '',
            };
          });

        // 2. Refresh table view to reflect filtered data
        this.rerender();
      })
      .catch((error) => {
        this.hs.stop();

        // console.error('Error while fetching intimation data:', error);

        // // Optional: show user-friendly error in UI
        // alert('Something went wrong while fetching data. Please try again later.');
      });
  }

  dataTableStatusBasedCardsRecords(title: string, type: string) {
    if (title === 'Policy Intimation') {
      this.PolicyIntimationData.total = this.getAllIntimationRecordsData.length;

      let approvedRecords: any[] = [];
      let pendingRecords: any[] = [];

      for (let i = 0; i < this.getAllIntimationRecordsData.length; i++) {
        const currentStatus = this.getAllIntimationRecordsData[i]?.STATUS;
        const record = this.getAllIntimationRecordsData[i];

        if (currentStatus && currentStatus === 'Approved') {
          approvedRecords.push(record);
        } else if (currentStatus && currentStatus.includes('Rejected')) {
        } else {
          pendingRecords.push(record);
        }
      }

      if (type === 'Approved') {
        this.policyIntimationDataTable = approvedRecords;
      } else if (type === 'Inprogress') {
        this.policyIntimationDataTable = pendingRecords;
      } else {
        this.policyIntimationDataTable = this.getAllIntimationRecordsData;
      }

      this.rerender();
    }
    if (title === 'Policy Registrations') {
      this.PolicyRegistrationData.total =
        this.getAllRegistrationRecordsData.length;

      let approvedRecords: any[] = [];
      let pendingRecords: any[] = [];

      for (let i = 0; i < this.getAllRegistrationRecordsData.length; i++) {
        const currentStatus = this.getAllRegistrationRecordsData[i]?.STATUS;
        const record = this.getAllRegistrationRecordsData[i];

        if (currentStatus && currentStatus === 'Approved') {
          approvedRecords.push(record);
        } else if (currentStatus && currentStatus.includes('Rejected')) {
        } else {
          pendingRecords.push(record);
        }
      }

      if (type === 'Approved') {
        this.policyRegistrationDataTable = approvedRecords;
      } else if (type === 'Inprogress') {
        this.policyRegistrationDataTable = pendingRecords;
      } else {
        this.policyRegistrationDataTable = this.getAllRegistrationRecordsData;
      }

      this.rerender();
    }
    if (title === 'Policy Updation') {
      this.PolicyUpdationData.total = this.getAllPolicyUpdationRecords.length;

      let approvedRecords: any[] = [];
      let pendingRecords: any[] = [];

      for (let i = 0; i < this.getAllPolicyUpdationRecords.length; i++) {
        const currentStatus = this.getAllPolicyUpdationRecords[i]?.STATUS;
        const record = this.getAllPolicyUpdationRecords[i];

        if (currentStatus && currentStatus === 'Approved') {
          approvedRecords.push(record);
        } else if (currentStatus && currentStatus.includes('Rejected')) {
        } else {
          pendingRecords.push(record);
        }
      }

      if (type === 'Approved') {
        this.policyUpdationDataTable = approvedRecords;
      } else if (type === 'Inprogress') {
        this.policyUpdationDataTable = pendingRecords;
      } else {
        this.policyUpdationDataTable = this.getAllPolicyUpdationRecords;
      }

      this.rerender();
    }
    if (title === 'Policy Declarations') {
      this.PolicyDeclarationsData.total =
        this.getAllPolicyDeclarationsRecords.length;

      let approvedRecords: any[] = [];
      let pendingRecords: any[] = [];

      for (let i = 0; i < this.getAllPolicyDeclarationsRecords.length; i++) {
        const currentStatus = this.getAllPolicyDeclarationsRecords[i]?.STATUS;
        const record = this.getAllPolicyDeclarationsRecords[i];

        if (currentStatus && currentStatus === 'Approved') {
          approvedRecords.push(record);
        } else if (currentStatus && currentStatus.includes('Rejected')) {
        } else {
          pendingRecords.push(record);
        }
      }

      if (type === 'Approved') {
        this.policyDeclarationsDataTable = approvedRecords;
      } else if (type === 'Inprogress') {
        this.policyDeclarationsDataTable = pendingRecords;
      } else {
        this.policyDeclarationsDataTable = this.getAllPolicyDeclarationsRecords;
      }

      this.rerender();
    }
    if (title === 'Claims Intimation') {
      this.ClaimsIntimationData.total =
        this.getAllClaimsIntimationRecords.length;

      let approvedRecords: any[] = [];
      let pendingRecords: any[] = [];

      for (let i = 0; i < this.getAllClaimsIntimationRecords.length; i++) {
        const currentStatus = this.getAllClaimsIntimationRecords[i]?.STATUS;
        const record = this.getAllClaimsIntimationRecords[i];

        if (currentStatus && currentStatus === 'Approved') {
          approvedRecords.push(record);
        } else if (currentStatus && currentStatus.includes('Rejected')) {
        } else {
          pendingRecords.push(record);
        }
      }

      if (type === 'Approved') {
        this.claimsIntimationDataTable = approvedRecords;
      } else if (type === 'Inprogress') {
        this.claimsIntimationDataTable = pendingRecords;
      } else {
        this.claimsIntimationDataTable = this.getAllClaimsIntimationRecords;
      }

      this.rerender();
    }
  }

  ensureArray(value: any): any[] {
    return Array.isArray(value) ? value : value ? [value] : [];
  }

  searchPolicyRegFilters() {
    this.hs.startReg();
    this.hs
      .ajax(
        'Get_All_Registration_Data',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {
          periodType: !this.useCustomDate ? this.selectPeriod : '',
          status: this.selectStatus,
          policyNumber: this.policyNumber,
          vendorName: this.vendorName,
          from_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.fromDate))
            : '',
          to_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.toDate))
            : '',
        }
      )
      .then((resp: any) => {
        this.hs.stopReg();
        const tableName = this.myTableNames["Registration"];
        this.policyRegistrationDataTable = this.ensureArray(resp.tuple)
          .filter(
            (item: any) => item?.old?.[tableName]?.STATUS
          )
          .map((item: any) => {
            const data = item?.old?.[tableName] || {};
            if (data?.POLICYNUMBER) {
              this.policyNumbersArray.add(data.POLICYNUMBER);
            }
            if (data?.VENDORNAME) {
              this.vendorNamesArray.add(data.VENDORNAME);
            }
            return {
              POLICYNUMBER: data?.POLICYNUMBER || '',
              REGISTRATION_CATEGORY: data?.REGISTRATION_CATEGORY || '',
              REGISTRATION_SUBCATEGORY: data?.REGISTRATION_SUBCATEGORY || '',
              POLICYSTARTDATE:
                this.formatDateToCustom(new Date(data?.POLICYSTARTDATE)) || '',
              POLICYENDDATE:
                this.formatDateToCustom(new Date(data?.POLICYENDDATE)) || '',
              SUMINSURED: data?.SUMINSURED || '',
              INSUREDNAME: data?.INSUREDNAME || '',
              PREMIUM: data?.PREMIUM || '',
              S_CREATEDDATE:
                this.formatDateToCustom(new Date(data?.S_CREATEDDATE)) || '',
              CreatedBy: '',
              DYNAMICFINANCIALYEAR: data?.DYNAMICFINANCIALYEAR || '',
              STATUS: data?.STATUS || '',
            };
          });
        // 2. Refresh table view to reflect filtered data
        this.rerender();
      })

      .catch((error) => {
        this.hs.stopReg();
      });
  }

  searchPolicyDeclarFilters() {
    this.hs.startPolDec();
    this.hs
      .ajax(
        'GET_ALL_DECLARATIONS_DATA',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {
          periodType: !this.useCustomDate ? this.selectPeriod : '',
          status: this.selectStatus,
          from_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.fromDate))
            : '',
          to_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.toDate))
            : '',
        }
      )
      .then((resp: any) => {
        this.hs.stopPolDec();
        const tableName = this.myTableNames["Declaration"];
        this.policyDeclarationsDataTable = this.ensureArray(resp.tuple)
          .filter(
            (item: any) =>
              item?.old?.[tableName]?.STATUS
          )
          .map((item: any) => {
            const data =
              item?.old?.[tableName] || {};
            return {
              DECLARATIONID: data?.DECLARATIONID || '',
              DECLARATIONFOR: data?.DECLARATIONFOR || '', //not found
              DECLARATIONTYPE: data?.DECLARATIONTYPE || '',
              MONTH: data?.MONTH || '',
              DECLAREDVALUE: data?.DECLAREDVALUE || '',
              DESCRIPTION: data?.DESCRIPTION || '',
              CREATEDBY_ID: data?.CREATEDBY_ID || '',
              S_CREATEDDATE: data?.S_CREATEDDATE || '',
              STATUS: data?.STATUS || '',
            };
          });
        // 2. Refresh table view to reflect filtered data
        this.rerender();
      })

      .catch((error) => {
        this.hs.stopPolDec();
      });
  }

  searchPolicyUpdationFilters() {
    this.hs.startPolUpd();
    this.hs
      .ajax(
        'Get_All_Updation_Data',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        {
          periodType: !this.useCustomDate ? this.selectPeriod : '',
          status: this.selectStatus,
          from_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.fromDate))
            : '',
          to_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.toDate))
            : '',
        }
      )
      .then((resp: any) => {
        this.hs.stopPolUpd();
        const tableName = this.myTableNames["Updation"];
        this.policyUpdationDataTable = ([] as any[])
          .concat(resp.tuple || [])
          .filter((item: any) => item?.old?.[tableName]?.STATUS)
          .map((item: any) => {
            const data = item?.old?.[tableName] || {};
            return {
              ENDORSEMENTNUMBER: data?.ENDORSEMENTNUMBER || '',
              POLICYNUMBER: data?.POLICYNUMBER || '',
              REGISTRATION_CATEGORY: data?.REGISTRATION_CATEGORY || '',
              REGISTRATION_SUBCATEGORY: data?.REGISTRATION_SUBCATEGORY || '',
              STATUS: data?.STATUS || '',
              UPDATIONDATE: data?.UPDATIONDATE || '',
              S_CREATEDDATE: data?.S_CREATEDDATE || '',
              USERID: data?.USERDN?.split(',')[0]?.split('=')[1] || '',
            };
          });

        console.log(this.policyUpdationDataTable);

        this.rerender();
      })

      .catch((error) => {
        this.hs.stopPolUpd();
      });
  }

  searchClaimIntimationFilters() {
    this.hs.startClaimIntim();
    this.hs
      .ajax(
        'Get_All_Claims_Data',
        'http://schemas.cordys.com/IPMSClaimsWSAppPackage',
        {
          periodType: !this.useCustomDate ? this.selectPeriod : '',
          status: this.selectStatus,
          type_of_claim: this.typeOfClaim,
          cause_of_loss: this.causeOfLoss,
          from_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.fromDate))
            : '',
          to_date: this.useCustomDate
            ? this.formatDateToCustom(new Date(this.toDate))
            : '',
          policyNumber: this.policyNumberOfClaims
        }
      )
      .then((resp: any) => {
        this.hs.stopClaimIntim();
        const tableName = this.myTableNames["ClaimIntimation"];
        this.claimsIntimationDataTable = this.ensureArray(resp.tuple)
          .filter(
            (item: any) =>
              item?.old?.[tableName]?.STATUS
          )
          .map((item: any) => {
            const data =
              item?.old?.[tableName] || {};

            if (data?.POLICYNUMBER) {
              this.claimsDistinctPolicyNumbers.add(data.POLICYNUMBER);
            }

            return {
              CLAIMNUMBER: data?.CLAIMNUMBER || '',
              SUBCATEGORY: data?.SUBCATEGORY || '', //NOT FOUND
              TYPEOFCLAIM: data?.TYPEOFCLAIM === 'PropertyClaim' ? 'Property Claim' : data?.TYPEOFCLAIM || '',
              CONTACTNUMBER: data?.CONTACTNUMBER || '',
              ADDRESSOFACCIDENNT: data?.ADDRESSOFACCIDENNT || '',
              CASUALTY: data?.CASUALTY || '',
              CONDITIONOFTRUCK: data?.CONDITIONOFTRUCK || '',
              CAUSEOFLOSS: data?.CAUSEOFLOSS || '',
              SUMINSURED: data?.SUMINSURED || '',
              STATUS: data?.STATUS || '',
              CREATEDBY_ID: data?.CREATEDBY_ID || '',
              S_CREATEDDATE: data?.S_CREATEDDATE || '',
            };
          });

        this.rerender();
      })

      .catch((error) => {
        this.hs.stopClaimIntim();
      });
  }

  clearFilters() {
    // Reset all filters
    this.hs.start();
    this.useCustomDate = false;
    this.selectPeriod = '';
    this.fromDate = '';
    this.toDate = '';
    this.typeChangeSelect = '';
    this.selectStatus = '';
    this.selectMapping = '';
    this.displayStatusSelect = false;
    this.displayYesNoSelect = false;
    // Reload original data via DataTable
    if ($.fn.DataTable.isDataTable('#tableData1')) {
      $('#tableData1').DataTable().ajax.reload();
      this.hs.stop();
    }
  }
  clearFiltersRegistration() {
    // Reset all filters
    this.hs.startReg();
    this.useCustomDate = false;
    this.selectPeriod = '';
    this.fromDate = '';
    this.toDate = '';
    this.selectStatus = '';
    this.displayStatusSelect = false;
    this.policyNumber = '';
    this.vendorName = '';
    // Reload original data via DataTable
    if ($.fn.DataTable.isDataTable('#tableData2')) {
      $('#tableData2').DataTable().ajax.reload();
      this.hs.stopReg();
    }
  }
  clearFiltersUpdation() {
    // Reset all filters
    this.hs.startPolUpd();
    this.useCustomDate = false;
    this.selectPeriod = '';
    this.fromDate = '';
    this.toDate = '';
    this.selectStatus = '';
    this.displayStatusSelect = false;
    // Reload original data via DataTable
    if ($.fn.DataTable.isDataTable('#tableData3')) {
      $('#tableData3').DataTable().ajax.reload();
      this.hs.stopPolUpd();
    }
  }

  clearFiltersDeclarations() {
    // Reset all filters
    this.hs.startPolDec();
    this.useCustomDate = false;
    this.selectPeriod = '';
    this.fromDate = '';
    this.toDate = '';
    this.selectStatus = '';
    this.displayStatusSelect = false;
    // Reload original data via DataTable
    if ($.fn.DataTable.isDataTable('#tableData4')) {
      $('#tableData4').DataTable().ajax.reload();
      this.hs.stopPolDec();
    }
  }

  clearFiltersClaimsIntimations() {
    // Reset all filters
    this.hs.startClaimIntim();
    this.useCustomDate = false;
    this.selectPeriod = '';
    this.fromDate = '';
    this.toDate = '';
    this.selectStatus = '';
    this.displayStatusSelect = false;
    this.causeOfLoss = '';
    this.typeOfClaim = '';
    // Reload original data via DataTable
    if ($.fn.DataTable.isDataTable('#tableData5')) {
      $('#tableData5').DataTable().ajax.reload();
      this.hs.stopClaimIntim();
    }
  }

  exportToExcel(excelData: []): void {
    // if(excelData === policyUpdationDataTable){

    // }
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
    this.clearModalFields();
  }

  clearModalFields() {
    this.fromDate = '';
    this.toDate = '';
    this.selectPeriod = '';
    this.selectStatus = '';
    this.selectMapping = '';
    this.typeChangeSelect = '';
    this.displayStatusSelect = false;
    this.displayYesNoSelect = false;
    // this.selectedMode = 'period';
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

  private formatDateToCustom(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0');

    const monthNames = [
      'JAN',
      'FEB',
      'MAR',
      'APR',
      'MAY',
      'JUN',
      'JUL',
      'AUG',
      'SEP',
      'OCT',
      'NOV',
      'DEC',
    ];
    const month = monthNames[date.getMonth()];

    const year = date.getFullYear().toString().slice(-2); // Get last two digits

    return `${day}-${month}-${year}`;
  }

  @ViewChild('intimationCardLoaderContainer') intimationCardRef!: ElementRef;
  @ViewChild('registrationCardLoaderContainer')
  registrationCardRef!: ElementRef;
  @ViewChild('updationCardLoaderContainer') updationCardRef!: ElementRef;
  @ViewChild('declarationsCardLoaderContainer') declarationCardRef!: ElementRef;
  @ViewChild('claimsIntimationCardLoaderContainer')
  claimsIntimationCardRef!: ElementRef;

  scrollToContainer(title: string) {
    let target: ElementRef | undefined;

    switch (title) {
      case 'Policy Intimation':
        target = this.intimationCardRef;
        break;
      case 'Policy Registrations':
        target = this.registrationCardRef;
        break;
      case 'Policy Updation':
        target = this.updationCardRef;
        break;
      case 'Policy Declarations':
        target = this.declarationCardRef;
        break;
      case 'Claims Intimation':
        target = this.claimsIntimationCardRef;
        break;
    }

    if (target) {
      setTimeout(() => {
        target?.nativeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 100); // Delay to ensure element is in DOM
    }
  }

  selectedCardIndexNew: number = -1;
  onCardClick(cardTitle: string, status: string, index: number) {
    this.selectedCardIndexNew = index;
    this.scrollToContainer(cardTitle);
    this.dataTableStatusBasedCardsRecords(cardTitle, status);
  }

  onRegDaysCardClick(cardTitle: string, data: []) {
    let target: ElementRef | undefined;

    target = this.registrationCardRef;

    if (target) {
      setTimeout(() => {
        target?.nativeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 100);
    }

    this.policyRegistrationDataTable = data;
    this.rerender();
  }

  // Tabs Logic

  activeTab: string = 'dashboard'; // default tab

  selectTab(tab: string) {
    this.activeTab = tab;

    // Reset tables
    this.showDataTable = false;
    this.showPolRegDataTable = false;
    this.showPolUpdationDataTable = false;
    this.showPolDeclarationsDataTable = false;
    this.showClaimsIntimationDataTable = false;

    // Destroy old table if exists
    if ($.fn.DataTable.isDataTable('#tableData1')) {
      $('#tableData1').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData2')) {
      $('#tableData2').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData3')) {
      $('#tableData3').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData4')) {
      $('#tableData4').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData5')) {
      $('#tableData5').DataTable().clear().destroy();
    }

    this.selectedCardIndex = null;
    //Added by Arun 
    if (tab === 'upload') {
      this.loadUploadedDocs();
    }

    if (tab === 'escalation') {
      this.loadEscalationList();
    }
    
  }

  selectedOption: string = '';

  onSectionChange() {
    // Reset all DataTable visibility flags
    this.showDataTable = false;
    this.showPolRegDataTable = false;
    this.showPolUpdationDataTable = false;
    this.showPolDeclarationsDataTable = false;
    this.showClaimsIntimationDataTable = false;

    this.useCustomDate = false;
    this.selectPeriod = '';
    this.fromDate = '';
    this.toDate = '';
    this.typeChangeSelect = '';
    this.selectStatus = '';
    this.selectMapping = '';
    this.displayStatusSelect = false;
    this.displayYesNoSelect = false;
    this.policyNumber = '';
    this.causeOfLoss = '';
    this.typeOfClaim = '';
    this.vendorName = '';

    // Destroy existing DataTables
    if ($.fn.DataTable.isDataTable('#tableData1')) {
      $('#tableData1').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData2')) {
      $('#tableData2').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData3')) {
      $('#tableData3').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData4')) {
      $('#tableData4').DataTable().clear().destroy();
    }
    if ($.fn.DataTable.isDataTable('#tableData5')) {
      $('#tableData5').DataTable().clear().destroy();
    }

    // Determine what to load based on selection
    switch (this.selectedOption) {
      case 'PIntimation':
        this.currentCard = 'Policy Intimation';
        this.setupDataTable();
        setTimeout(() => {
          const tableName = this.myTableNames["Intimation"];
          this.showDataTable = true;
          this.getChartsData(tableName);
        }, 0);
        break;

      case 'PRegistrations':
        this.currentCard = 'Policy Registrations';
        this.setupDataTableForPolicyRegistration();
        setTimeout(() => {
          const tableName = this.myTableNames["Registration"];
          this.showPolRegDataTable = true;
          //   this.buildRegExpiryCards();
          this.getChartsData(tableName);
        }, 0);
        break;

      case 'PUpdation':
        this.currentCard = 'Policy Updation';
        this.setupDataTableForPolicyUpdation();
        setTimeout(() => {
          this.showPolUpdationDataTable = true;
          this.getPolicyUpdationChartsData();
        }, 0);
        break;

      case 'CIntimations':
        this.currentCard = 'Claims Intimation';
        this.setupDataTableForClaimsIntimation();
        setTimeout(() => {
          this.showClaimsIntimationDataTable = true;
          this.getEachClaimIntimTypeWise();
        }, 0);
        break;

      case 'PDeclarations':
        this.currentCard = 'Policy Declarations';
        this.setupDataTableForPolicyDeclarations();
        setTimeout(() => {
          this.showPolDeclarationsDataTable = true;
          this.getPolicyDeclarationChartsData();
        }, 0);
        break;

      default:
        console.warn('Unknown section selected:', this.selectedOption);
    }
  }

  expiryTypeWiseSummary: any[] = [];

  async getEachExpiryRecordData() {
    this.expiryTypeWiseSummary = [];

    const type_of_expiry = [
      '150',
      '120',
      '90',
      '60',
      '45',
      '30',
      '15',
    ];

    for (let i = 0; i < type_of_expiry.length; i++) {
      await this.getAllRegExpiryRecordsFxn(type_of_expiry[i]);
    }

    console.log(this.expiryTypeWiseSummary);
    //  this.buildRegExpiryCards(this.expiryTypeWiseSummary);
  }


  async getAllRegExpiryRecordsFxn(daysahead: string): Promise<void> {
    const resp: any = await this.hs.ajax(
      'Policy_Expiry_Data',
      'http://schemas.cordys.com/MarutiWSAppServerPackage',
      { daysahead: daysahead }
    );
    const tableName = this.myTableNames["Registration"];
    const mappedData = this.ensureArray(resp.tuple)
      .filter((item: any) => item?.old?.[tableName]?.STATUS)
      .map((item: any) => {
        const data = item?.old?.[tableName] || {};
        return {
          PREMIUM: data?.PREMIUM || '',
          SUMINSURED: data?.SUMINSURED || '',
          //  New Field Added
          POLICYNUMBER: data?.POLICYNUMBER || '',
          REGISTRATION_CATEGORY: data?.REGISTRATION_CATEGORY || '',
          REGISTRATION_SUBCATEGORY: data?.REGISTRATION_SUBCATEGORY || '',
          POLICYSTARTDATE: data?.POLICYSTARTDATE || '',
          POLICYENDDATE: data?.POLICYENDDATE || '',
          INSUREDNAME: data?.INSUREDNAME || '',
          S_CREATEDDATE: data?.S_CREATEDDATE || '',
          CreatedBy: '',
          DYNAMICFINANCIALYEAR: data?.DYNAMICFINANCIALYEAR || '',
          STATUS: data?.STATUS || '',

        };
      });

    const total = mappedData.length;
    let netPremium = 0;
    let totalSumInsured = 0;

    for (const record of mappedData) {
      netPremium += Number(record.PREMIUM);
      totalSumInsured += Number(record.SUMINSURED);
    }

    const summary = {
      type: daysahead,
      total,
      netPremium,
      totalSumInsured,
      colorClass: this.colorMapping[daysahead]?.colorClass || 'bg-secondary',
      borderColor: this.colorMapping[daysahead]?.borderColor || 'border-secondary',
      dataTableData: mappedData
    };

    this.expiryTypeWiseSummary.push(summary);
  }

  colorMapping: any = {
    '150': { colorClass: 'bg-secondary', borderColor: 'border-secondary' },  // Gray
    '120': { colorClass: 'bg-primary', borderColor: 'border-primary' },      // Blue
    '90': { colorClass: 'bg-success', borderColor: 'border-success' },      // Green
    '60': { colorClass: 'bg-info', borderColor: 'border-info' },            // Cyan
    '45': { colorClass: 'bg-warning', borderColor: 'border-warning' },      // Yellow
    '30': { colorClass: 'bg-danger', borderColor: 'border-danger' },        // Red
    '15': { colorClass: 'bg-dark', borderColor: 'border-dark' },            // Black
  };




  //   registrationExpiryCardsData: any[] = [];

  // //   buildRegExpiryCards(data:any) {
  // //     this.registrationExpiryCardsData = 
  // //     [
  // //   {
  // //     title: `T-${data.type}`,
  // //     count: data.total,
  // //     netPremium: data.netPremium,
  // //     sumInsured: '39 Lakh CR.',
  // //     colorClass: 'bg-dark',
  // //     borderColor: 'border-dark'
  // //   },
  // //   {
  // //     title: 'T-60',
  // //     count: 1,
  // //     netPremium: '10,62,420',
  // //     sumInsured: '344.85 CR.',
  // //     colorClass: 'bg-pink',
  // //     borderColor: 'border-pink'
  // //   },
  // //   {
  // //     title: 'T-30',
  // //     count: 3,
  // //     netPremium: '5.25 CR.',
  // //     sumInsured: '415.00 CR.',
  // //     colorClass: 'bg-blue',
  // //     borderColor: 'border-blue'
  // //   },
  // // ];
  // //   }
  // ---Added by Arun for DOCUMENT UPLOAD STATE ---

  selectedFiles: File[] = [];
  uploadedFiles: File[] = [];
  uploadFolder: string = ''; // optional, will be sent to server as 'targetFolder'
  uploading = false;
  uploadProgress = 0;
  uploadedDocs: Array<{ storedName: string; displayName: string; uploadedOn: string; downloadUrl: string; description: string; isEditing: Boolean }> = [];

  private readonly API_BASE = 'http://localhost:3000/api/documents';
 
  addDescription() {

  }
  // Called when user selects files
  base64File: string | null = null;
  fileName: string | null = null;
  uploadSelectedFiles() {
    if (!this.selectedFiles.length) return;
    const file: File = this.selectedFiles[0];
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
        'UploadTemplate',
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
          resp.tuple.old.uploadTemplate.uploadTemplate
        );
        this.uploadedFileName = resp.tuple.old.uploadTemplate.uploadTemplate;
        this.uploadedFiles.push(this.selectedFiles[0]);
const newUploadedFilesNames: string[] = [resp.tuple.old.uploadTemplate.uploadTemplate];

const latestuploadedDocs = newUploadedFilesNames.map(str => {
  const [nameWithPrefix, ext] = str.split(".");
  const [fileBase, epoch] = nameWithPrefix.split("_");

  const date = new Date(Number(epoch));
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
this.addEntryInIPMSForDescription(str);
  return {
    storedName: str,
    displayName: `${fileBase}.${ext}`,
    uploadedOn: `${dd}-${mm}-${yyyy}`,
    downloadUrl: str,
    description: "",
    isEditing: false
  };
});



this.uploadedDocs.push(...latestuploadedDocs);
        this.selectedFiles = []
      })
      .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });
  }
  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;
    const files = Array.from(input.files);
    this.selectedFiles = this.selectedFiles.concat(files);
    input.value = ''; // allow re-select same files later
  }

  get previewFiles(): File[] {
    const first = (this.selectedFiles && this.selectedFiles.length) ? [this.selectedFiles[0]] : [];
    return [...this.uploadedFiles, ...first];
  }

  removeSelectedFile(index: number) {
    if (index >= this.uploadedFiles.length) {
      this.selectedFiles.splice(index - this.uploadedFiles.length, 1);
    }
  }

  addEntryInIPMSForDescription(filename: string) {
this.hs
      .ajax(
        'UpdateIpmsTemplates',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
       {
        tuple: {
          new: {
            IPMS_TEMPLATES: {
              FILENAME: filename,
              DESCRIPTION: ""
            }
          }
        }
      }
      )
      .then((resp: any) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.log(
          'SERVICE RESPONSE:',
          resp
        );
      })
      .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });
}
  clearSelectedFiles() {
    this.selectedFiles = [];
  }

  // Uploads files as multipart/form-data to server endpoint API_BASE + '/upload'
  uploadFiles() {
    if (!this.selectedFiles.length) return;

    const fd = new FormData();
    this.selectedFiles.forEach(f => fd.append('files', f, f.name));
    if (this.uploadFolder && this.uploadFolder.trim()) {
      fd.append('targetFolder', this.uploadFolder.trim());
    }

    this.uploading = true;
    this.uploadProgress = 0;

    this.http.post<any>(`${this.API_BASE}/upload`, fd, {
      reportProgress: true,
      observe: 'events'
    }).subscribe({
      next: ev => {
        if (ev.type === HttpEventType.UploadProgress && ev.total) {
          this.uploadProgress = Math.round((100 * ev.loaded) / ev.total);
        } else if (ev.type === HttpEventType.Response) {
          // server responded; refresh list from server
          this.loadUploadedDocs();
          this.clearSelectedFiles();
          this.uploading = false;
          this.uploadProgress = 0;
        }
      },
      error: err => {
        console.error('Upload failed', err);
        this.uploading = false;
        this.uploadProgress = 0;
      }
    });
  }

  // Load files stored on server ('/getUpoadedFileNames')
  loadUploadedDocs() {
     console.log('get all uploaded files:');
    this.hs.startLoader('assetCardLoaderContainer');
    debugger;
    this.hs
      .ajax(
        'GetAllIpmsTemplates',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
        {
        }
      )
      .then((resp: any) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.log(
          'SERVICE RESPONSE:',
          resp
        );

       const tuples = Array.isArray(resp.tuple)
  ? resp.tuple
  : [resp.tuple];
        this.uploadedDocs = tuples.map((tuple: any) => {
          const str = tuple.old.IPMS_TEMPLATES.FILENAME
         const [nameWithPrefix, ext] = str.split(".");
    const [fileBase, epoch] = nameWithPrefix.split("_");
    const date = new Date(Number(epoch));
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();

    return {storedName: str,
            displayName: `${fileBase}.${ext}`,
            uploadedOn: `${dd}-${mm}-${yyyy}`,
            downloadUrl:str,
            description: tuple.old.IPMS_TEMPLATES.DESCRIPTION,
            isEditing: false
          }
      })
  })
      .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });
  }

  downloadUploadedDoc(doc: any) {
 if (!doc || !doc.downloadUrl) return;
         console.log('get all uploaded files:');
    this.hs.startLoader('assetCardLoaderContainer');
    debugger;
    this.hs
      .ajax(
        'DownloadTemplateFiles',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
        {
           fileName: doc.downloadUrl|| '',
        }
      )
      .then((resp: any) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.log(
          'SERVICE RESPONSE:',
          resp.tuple.old.downloadTemplateFiles.downloadTemplateFiles
        );
           const base64 = resp.tuple.old.downloadTemplateFiles.downloadTemplateFiles;
      if (!base64) return alert("File not found.");

      const binary = atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);

      for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes]);
      const fileName = doc.displayName || doc.downloadUrl;

      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      URL.revokeObjectURL(link.href);
  })  .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });
  }

editDesc(doc: any) {
  doc._oldDescription = doc.description; // backup
  doc.isEditing = true;
}

saveDesc(doc: any) {
  doc.isEditing = false;

   this.hs
      .ajax(
        'UpdateIpmsTemplates',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
       {
        tuple: {
          old: {
            IPMS_TEMPLATES: {
              FILENAME: doc.storedName      
            }
          },
           new: {
            IPMS_TEMPLATES: {
              FILENAME: doc.storedName,
              DESCRIPTION:  doc.description    
            }
          }
        }
      }
      )
      .then((resp: any) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.log(
          'SERVICE RESPONSE:',
          resp
        );
      })
      .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });

  // TODO: call API to update description
  // this.service.updateDescription(doc.id, doc.description)
}

cancelEdit(doc: any) {
  doc.description = doc._oldDescription;
  doc.isEditing = false;
}

  // Delete file on server (DELETE API_BASE + '/:storedName')
  deleteUploadedDoc(doc: any) {
    if (!doc || !doc.storedName) return;
         console.log('get all uploaded files:');
    this.hs.startLoader('assetCardLoaderContainer');
    debugger;
    this.hs
      .ajax(
        'DeleteUploadedFile',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
        {
           fileName: doc.storedName || '',
        }
      )
      .then((resp: any) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.log(
          'SERVICE RESPONSE:',
          resp.tuple.old.deleteUploadedFile.deleteUploadedFile
        );

        alert(resp.tuple.old.deleteUploadedFile.deleteUploadedFile ? "File deleted successfully" : "File deletion failed. Please try again");
        if (resp.tuple.old.deleteUploadedFile.deleteUploadedFile) {
          this.deleteEntryFromIPMSTemplate(doc.storedName)
        this.uploadedDocs = this.uploadedDocs.filter(document => {
         return doc.storedName != document.storedName;
  })
}
})
      .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });
  }

  deleteEntryFromIPMSTemplate(filename: string) {

    this.hs
      .ajax(
        'UpdateIpmsTemplates',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
       {
        tuple: {
          old: {
            IPMS_TEMPLATES: {
              FILENAME: filename      
            }
          }
        }
      }
      )
      .then((resp: any) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.log(
          'SERVICE RESPONSE:',
          resp
        );
      })
      .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });

  }
  //Code for the Escalation screen functionality-added by arun Kumar(14-10-2025)
  // === NEW ESCALATION: START === (HELPERS + CRUD)
  // Helper to read AppWorks response in the expected pattern

  private readCordys(resp: any, methodName: string): any {
    try {
      if (!resp || !resp.tuple || !resp.tuple.old) return null;
      const key = methodName.charAt(0).toLowerCase() + methodName.slice(1);
      const container = resp.tuple.old[key];
      if (!container) {
        if (resp.tuple.old[methodName] && resp.tuple.old[methodName][methodName]) {
          return resp.tuple.old[methodName][methodName];
        }
        return null;
      }
      return container[key];
    } catch (e) {
      console.warn('readCordys failed', e);
      return null;
    }
  }

  private normalizeAsArray(val: any): any[] {
    if (!val) return [];
    return Array.isArray(val) ? val : [val];
  }

  /* ======== CRUD & selection methods (used by your HTML) ======== */

  /** Load escalation list from AppWorks */
  loadEscalationList() {
     console.log('get all escalation list');
    this.hs.startLoader('assetCardLoaderContainer');
    debugger;
    this.hs
      .ajax(
        'GetAllIpmsEscalationMasterData',
        'http://schemas.cordys.com/IPMSFileUploadsWsAppPackage',
        {
        }
      )
      .then((resp: any) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.log(
          'SERVICE RESPONSE:',
          resp.tuple
        );
const tuples = resp?.tuple || [];
        if (Array.isArray(tuples)){
             this.escalationList = tuples.map((tuple: any) => {
              debugger;
  const data = tuple.old.IPMS_ESCALATION_MASTER;
          return { esclId: data.ESCL_ID,
            userId: data.USER_ID,
            name: data.NAME,
            email: data.EMAIL_ID,
            mobile: data.MOBILE_NO,
            dept: data.DEPT,
            status: data.STATUS,
            info: data.INFO
          }

      })
    }
  })
      .catch((error) => {
        this.hs.stopLoader('assetCardLoaderContainer');
        console.error('Service call failed:', error);
      });
 
  }

  /** Add or Update escalation entry (bound to form submit) */
  saveEscalation(): void {
    if (!this.escalationForm) return;
    if (this.escalationForm.invalid) {
      this.escalationForm.markAllAsTouched();
      return;
    }

    const f = this.escalationForm.value;
    const payloadBase: any = {
      Name: f.name.trim(),
      Email: f.email.trim(),
      Dept:f.dept.trim(),
      Info: f.info.trip(),
      Mobile: f.mobile.trim(),
      Status: f.status
    };

    this.saving = true;
    if (this.hs.startLoader) this.hs.startLoader('escalationSaveLoader');

    if (this.editMode && this.editId) {
      const payload = { ID: this.editId, ...payloadBase };
      this.hs.ajax(this.M_UPDATE, this.ESC_NS, payload)
        .then((resp: any) => {
          if (this.hs.stopLoader) this.hs.stopLoader('escalationSaveLoader');

          const idx = this.escalationList.findIndex(x => String(x.id) === String(this.editId));
          if (idx > -1) {
            this.escalationList[idx] = {
              ...this.escalationList[idx],
              name: payloadBase.Name,
              email: payloadBase.Email,
              mobile: payloadBase.Mobile,
              status: payloadBase.Status
            };
          }
          this.resetForm();
        })
        .catch((err: any) => {
          if (this.hs.stopLoader) this.hs.stopLoader('escalationSaveLoader');
          console.error('UpdateEscalation failed', err);
        })
        .finally(() => (this.saving = false));
    } else {
      this.hs.ajax(this.M_CREATE, this.ESC_NS, payloadBase)
        .then((resp: any) => {
          if (this.hs.stopLoader) this.hs.stopLoader('escalationSaveLoader');
          const created = this.readCordys(resp, this.M_CREATE) || resp || {};
          const newObj = {
            id: created && (created.ID || created.id) ? (created.ID || created.id) : (new Date().getTime()),
            name: created && (created.NAME || created.name) ? (created.NAME || created.name) : payloadBase.Name,
            email: created && (created.EMAIL || created.email) ? (created.EMAIL || created.email) : payloadBase.Email,
            mobile: created && (created.MOBILE || created.mobile) ? (created.MOBILE || created.mobile) : payloadBase.Mobile,
            status: created && (created.STATUS || created.status) ? (created.STATUS || created.status) : payloadBase.Status,
            createdAt: created && (created.CREATED_AT || created.createdAt) ? (created.CREATED_AT || created.createdAt) : (new Date()).toISOString()
          };
          this.escalationList.unshift(newObj);
          this.resetForm();
        })
        .catch((err: any) => {
          if (this.hs.stopLoader) this.hs.stopLoader('escalationSaveLoader');
          console.error('CreateEscalation failed', err);
        })
        .finally(() => (this.saving = false));
    }
  }

  /** Populate form for editing a row */
  editRow(row: any): void {
    this.editMode = true;
    this.editId = row.id || null;
    this.escalationForm.patchValue({
      name: row.name,
      email: row.email,
      mobile: row.mobile,
      dept: row.dept,
      info: row.info,
      status: row.status || 'Active'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Reset form & exit edit mode */
  resetForm(): void {
    if (!this.escalationForm) return;
    this.escalationForm.reset({ name: '', email: '', mobile: '', dept: '', info: '', status: 'Active' });
    this.editMode = false;
    this.editId = null;
    this.saving = false;
  }

  /** Delete single row */
  deleteRow(row: any): void {
    if (!confirm(`Delete ${row.name}?`)) return;
    const id = row.id;
    if (!id) {
      this.escalationList = this.escalationList.filter(x => x !== row);
      return;
    }
    if (this.hs.startLoader) this.hs.startLoader('escalationDeleteLoader');

    this.hs.ajax(this.M_DELETE, this.ESC_NS, { ID: id })
      .then((resp: any) => {
        if (this.hs.stopLoader) this.hs.stopLoader('escalationDeleteLoader');
        this.escalationList = this.escalationList.filter(x => String(x.id) !== String(id));
        this.selectedIds.delete(id);
        this.allSelected = this.selectedIds.size === this.escalationList.length && this.escalationList.length > 0;
      })
      .catch((err: any) => {
        if (this.hs.stopLoader) this.hs.stopLoader('escalationDeleteLoader');
        console.error('DeleteEscalation failed', err);
      });
  }

  /* ---------- Selection helpers for checkboxes ---------- */
  toggleRowSelection(row: any, event: Event): void {
    const input = event.target as HTMLInputElement;
    const checked = input.checked;

    const key = row.id || row.email || row.mobile;
    if (checked) this.selectedIds.add(key);
    else this.selectedIds.delete(key);
    this.allSelected = this.selectedIds.size === this.escalationList.length && this.escalationList.length > 0;
  }

  isSelected(row: any): boolean {
    const key = row.id || row.email || row.mobile;
    return this.selectedIds.has(key);
  }

  toggleSelectAll(event: Event): void {
      const input = event.target as HTMLInputElement;
  const checked = input.checked;

    this.selectedIds.clear();
    if (checked) {
      this.escalationList.forEach(r => {
        const key = r.id || r.email || r.mobile;
        this.selectedIds.add(key);
      });
    }
    this.allSelected = checked;
  }

  hasAnySelected(): boolean {
    return this.selectedIds.size > 0;
  }

  /* ---------- Bulk delete ---------- */
  deleteSelected(): void {
    if (!this.hasAnySelected()) return;
    if (!confirm(`Delete ${this.selectedIds.size} selected row(s)?`)) return;

    const ids = Array.from(this.selectedIds).map(x => String(x));
    if (this.hs.startLoader) this.hs.startLoader('escalationBulkDeleteLoader');

    // try bulk delete; payload shape uses Cordys convention { IDs: { ID: [...] } }
    this.hs.ajax(this.M_BULKDEL, this.ESC_NS, { IDs: { ID: ids } })
      .then((resp: any) => {
        if (this.hs.stopLoader) this.hs.stopLoader('escalationBulkDeleteLoader');
        this.escalationList = this.escalationList.filter(r => !this.selectedIds.has(String(r.id || r.email || r.mobile)));
        this.selectedIds.clear();
        this.allSelected = false;
      })
      .catch((err: any) => {
        // fallback - delete sequentially if bulk fails
        console.warn('BulkDeleteEscalation failed, falling back to single deletes', err);
        const promises = ids.map(id => this.hs.ajax(this.M_DELETE, this.ESC_NS, { ID: id }));
        Promise.all(promises)
          .then(() => {
            this.escalationList = this.escalationList.filter(r => !ids.includes(String(r.id || r.email || r.mobile)));
            this.selectedIds.clear();
            this.allSelected = false;
          })
          .catch(e => console.error('Fallback delete(s) failed', e))
          .finally(() => {
            if (this.hs.stopLoader) this.hs.stopLoader('escalationBulkDeleteLoader');
          });
      });
  }

  /* Convenience wrapper used by your HTML 'Refresh' button */
  refreshEscalationList() {
    this.loadEscalationList();
  }

  // === NEW ESCALATION: END ===


}
