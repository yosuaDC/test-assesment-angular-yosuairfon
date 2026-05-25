import { Component, OnInit, OnDestroy } from '@angular/core';
import { EmployeeService } from '../../core/services/employee.service';
import { Employee, PaginationState } from '../../core/models/employee.model';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss']
})
export class EmployeeListComponent implements OnInit, OnDestroy {
  employees: Employee[] = [];
  totalRecords = 0;
  isLoading = false;
  groups: string[] = [];
  
  notification: { message: string, type: 'edit' | 'delete' | 'success' } | null = null;

  paginationState: PaginationState = {
    page: 1,
    pageSize: 10,
    sortColumn: '',
    sortDirection: 'asc',
    search: {
      name: '',
      group: ''
    }
  };

  Math = Math; // Expose Math for template

  private searchSubject = new Subject<void>();
  private destroy$ = new Subject<void>();

  constructor(
    private employeeService: EmployeeService,
    private router: Router
  ) {
    this.groups = this.employeeService.getGroups();
    this.paginationState = this.employeeService.getListState();
  }

  ngOnInit(): void {
    this.loadData();

    this.searchSubject.pipe(
      debounceTime(400),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.paginationState.page = 1;
      this.saveStateAndLoad();
    });
  }

  ngOnDestroy(): void {
    this.employeeService.setListState(this.paginationState);
    this.destroy$.next();
    this.destroy$.complete();
  }

  saveStateAndLoad(): void {
    this.employeeService.setListState(this.paginationState);
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.employeeService.getEmployees(
      this.paginationState.page,
      this.paginationState.pageSize,
      this.paginationState.sortColumn,
      this.paginationState.sortDirection,
      this.paginationState.search
    ).pipe(takeUntil(this.destroy$)).subscribe(res => {
      this.employees = res.data;
      this.totalRecords = res.total;
      this.isLoading = false;
    });
  }

  onSearchChange(): void {
    this.searchSubject.next();
  }

  onPageChange(newPage: number): void {
    if (newPage >= 1 && newPage <= this.totalPages) {
      this.paginationState.page = newPage;
      this.saveStateAndLoad();
    }
  }

  onPageSizeChange(event: any): void {
    this.paginationState.pageSize = Number(event.target.value);
    this.paginationState.page = 1;
    this.saveStateAndLoad();
  }

  onSort(column: string): void {
    if (this.paginationState.sortColumn === column) {
      this.paginationState.sortDirection = this.paginationState.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.paginationState.sortColumn = column;
      this.paginationState.sortDirection = 'asc';
    }
    this.saveStateAndLoad();
  }

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.paginationState.pageSize);
  }

  navigateToAdd(): void {
    this.router.navigate(['/employees/add']);
  }

  viewDetail(id: string): void {
    this.router.navigate(['/employees', id]);
  }

  editEmployee(employee: Employee, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/employees/edit', employee.id]);
  }

  deleteEmployee(employee: Employee, event: Event): void {
    event.stopPropagation();
    if (confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}?`)) {
      this.employeeService.deleteEmployee(employee.id).subscribe(success => {
        if (success) {
          this.showNotification(`Deleted employee ${employee.firstName} ${employee.lastName}`, 'delete');
          this.loadData();
        }
      });
    }
  }

  formatCurrency(value: number): string {
    return 'Rp. ' + value.toLocaleString('id-ID') + ',00';
  }

  showNotification(message: string, type: 'edit' | 'delete' | 'success'): void {
    this.notification = { message, type };
    setTimeout(() => {
      this.notification = null;
    }, 3000);
  }
}
