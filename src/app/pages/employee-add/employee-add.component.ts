import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeService } from '../../core/services/employee.service';

@Component({
  selector: 'app-employee-add',
  templateUrl: './employee-add.component.html',
  styleUrls: ['./employee-add.component.scss']
})
export class EmployeeAddComponent implements OnInit {
  employeeForm!: FormGroup;
  groups: string[] = [];
  filteredGroups: string[] = [];
  groupSearch: string = '';
  isDropdownOpen = false;
  maxDate: string;
  isSaving = false;
  
  isEditMode = false;
  editId: string | null = null;
  pageTitle = 'Add New Employee';

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.groups = this.employeeService.getGroups();
    this.filteredGroups = [...this.groups];
    
    // Set max date to today for birthDate
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
  }

  ngOnInit(): void {
    this.employeeForm = this.fb.group({
      username: ['', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      birthDate: ['', Validators.required],
      basicSalary: ['', [Validators.required, Validators.min(0)]],
      status: ['', Validators.required],
      group: ['', Validators.required]
    });

    this.editId = this.route.snapshot.paramMap.get('id');
    if (this.editId) {
      this.isEditMode = true;
      this.pageTitle = 'Edit Employee';
      this.loadEmployee(this.editId);
    }
  }

  loadEmployee(id: string): void {
    this.employeeService.getEmployeeById(id).subscribe(emp => {
      if (emp) {
        let dateStr = '';
        if (emp.birthDate) {
          const d = new Date(emp.birthDate);
          dateStr = d.toISOString().split('T')[0];
        }
        
        this.employeeForm.patchValue({
          username: emp.username,
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          birthDate: dateStr,
          basicSalary: emp.basicSalary,
          status: emp.status,
          group: emp.group
        });
      } else {
        this.router.navigate(['/employees']);
      }
    });
  }

  onGroupSearch(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    this.filteredGroups = this.groups.filter(g => g.toLowerCase().includes(searchTerm));
  }

  selectGroup(group: string): void {
    this.employeeForm.patchValue({ group });
    this.isDropdownOpen = false;
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) {
      this.filteredGroups = [...this.groups];
      this.groupSearch = '';
    }
  }

  onCancel(): void {
    this.router.navigate(['/employees']);
  }

  onSubmit(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const formValue = this.employeeForm.value;
    
    const employeeData = {
      ...formValue,
      birthDate: new Date(formValue.birthDate),
      description: new Date(), // As per requirements
      id: this.isEditMode ? this.editId! : ''
    };

    if (this.isEditMode) {
      this.employeeService.updateEmployee(employeeData).subscribe({
        next: () => {
          this.isSaving = false;
          this.router.navigate(['/employees']);
        },
        error: () => {
          this.isSaving = false;
          alert('Failed to update employee');
        }
      });
    } else {
      this.employeeService.addEmployee(employeeData).subscribe({
        next: () => {
          this.isSaving = false;
          this.router.navigate(['/employees']);
        },
        error: () => {
          this.isSaving = false;
          alert('Failed to save employee');
        }
      });
    }
  }
}
