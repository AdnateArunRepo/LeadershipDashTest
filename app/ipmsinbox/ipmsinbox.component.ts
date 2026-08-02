import { Component } from '@angular/core';
import { HeroService } from '../hero.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-ipmsinbox',
  templateUrl: './ipmsinbox.component.html',
  styleUrls: ['./ipmsinbox.component.scss'],
})
export class IpmsinboxComponent {
  constructor(private hs: HeroService, private route: ActivatedRoute) {}

  userParam: any;
  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.userParam = params['user']
        ? decodeURIComponent(params['user'])
        : null;
      this.getUserTasks();
      console.log('Extracted Parameter:', this.userParam);
    });
  }

  pendingTasks: any = [];
  completedTasks: any = [];
  getUserTasks() {
    const that = this;
    this.hs
      .ajax(
        'GetUserTasks',
        'http://schemas.cordys.com/MarutiWSAppServerPackage',
        { userID: this.userParam }
      )
      .then((resp: any) => {
        // that.pendingTasks = that.hs.xmltojson(resp, 'IPMS_Utilities');
        that.sortTasks(that.hs.xmltojson(resp, 'IPMS_Utilities'));
        console.log('pendingTasks', that.pendingTasks);
        console.log('completedTasks', that.completedTasks);
      });
  }

  sortTasks(alltasks: any): void {
    alltasks.forEach((task: any) => {
      if (task.STATUS === 'Pending') {
        this.pendingTasks.push(task);
      } else if (task.STATUS === 'Completed') {
        this.completedTasks.push(task);
      }
    });
  }

  private _searchText: string = '';

  get searchText(): string {
    return this._searchText;
  }

  set searchText(value: string) {
    this._searchText = value.toLowerCase(); // Normalize input
  }

  get filteredPendingTasks() {
    return this.pendingTasks.filter((task: any) =>
      Object.values(task).some((value: any) =>
        value.toString().toLowerCase().includes(this._searchText)
      )
    );
  }

  get filteredCompletedTasks() {
    return this.completedTasks.filter((task: any) =>
      Object.values(task).some((value: any) =>
        value.toString().toLowerCase().includes(this._searchText)
      )
    );
  }

  onButtonClick(taskurl: string) {
    window.open(taskurl, '_blank');
  }
}