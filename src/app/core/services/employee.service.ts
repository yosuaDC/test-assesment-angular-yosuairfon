import { Injectable } from '@angular/core';
import { Employee } from '../models/employee.model';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private employees: Employee[] = [];
  private employeesSubject = new BehaviorSubject<Employee[]>([]);

  public employees$ = this.employeesSubject.asObservable();

  private listState: any = {
    page: 1,
    pageSize: 10,
    sortColumn: '',
    sortDirection: 'asc',
    search: {
      name: '',
      group: ''
    }
  };

  constructor() {
    this.generateDummyData();
  }

  getListState() {
    return this.listState;
  }

  setListState(state: any) {
    this.listState = { ...state };
  }

  private generateDummyData() {
    const groups = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'IT', 'Operations', 'Product', 'Design', 'Customer Support'];
    const statuses = ['Active', 'Inactive', 'On Leave'];

    for (let i = 1; i <= 100; i++) {
      this.employees.push({
        id: i.toString(),
        username: `user${i}`,
        firstName: `First${i}`,
        lastName: `Last${i}`,
        email: `user${i}@example.com`,
        birthDate: new Date(1980 + Math.floor(Math.random() * 20), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        basicSalary: Math.floor(Math.random() * 10000000) + 5000000,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        group: groups[Math.floor(Math.random() * groups.length)],
        description: new Date() // Spec asked for datetime for description
      });
    }
    this.employeesSubject.next([...this.employees]);
  }

  getEmployees(page: number, pageSize: number, sortColumn: string, sortDirection: 'asc' | 'desc', searchParams: any): Observable<{ data: Employee[], total: number }> {
    return of(null).pipe(
      delay(300), // Simulate network delay
      map(() => {
        let filtered = [...this.employees];

        // Searching (AND rule)
        if (searchParams.name && searchParams.name.trim() !== '') {
          const query = searchParams.name.trim().toLowerCase();
          filtered = filtered.filter(e => 
            e.firstName.toLowerCase().includes(query) || 
            e.lastName.toLowerCase().includes(query)
          );
        }
        if (searchParams.group && searchParams.group.trim() !== '') {
          filtered = filtered.filter(e => e.group === searchParams.group);
        }

        // Sorting
        if (sortColumn) {
          filtered.sort((a: any, b: any) => {
            let valA = a[sortColumn];
            let valB = b[sortColumn];
            
            if (valA instanceof Date) valA = valA.getTime();
            if (valB instanceof Date) valB = valB.getTime();
            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();

            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
          });
        }

        const total = filtered.length;
        const start = (page - 1) * pageSize;
        const data = filtered.slice(start, start + pageSize);

        return { data, total };
      })
    );
  }

  getEmployeeById(id: string): Observable<Employee | undefined> {
    return of(this.employees.find(e => e.id === id)).pipe(delay(300));
  }

  addEmployee(employee: Employee): Observable<boolean> {
    employee.id = (this.employees.length + 1).toString();
    this.employees.unshift(employee);
    this.employeesSubject.next([...this.employees]);
    return of(true).pipe(delay(500));
  }

  updateEmployee(employee: Employee): Observable<boolean> {
    const index = this.employees.findIndex(e => e.id === employee.id);
    if (index !== -1) {
      this.employees[index] = employee;
      this.employeesSubject.next([...this.employees]);
      return of(true).pipe(delay(500));
    }
    return of(false);
  }

  deleteEmployee(id: string): Observable<boolean> {
    const index = this.employees.findIndex(e => e.id === id);
    if (index !== -1) {
      this.employees.splice(index, 1);
      this.employeesSubject.next([...this.employees]);
      return of(true).pipe(delay(500));
    }
    return of(false);
  }

  getGroups(): string[] {
    return ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'IT', 'Operations', 'Product', 'Design', 'Customer Support'];
  }
}
