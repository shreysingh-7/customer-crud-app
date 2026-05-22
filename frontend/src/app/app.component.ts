import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Customer, CustomerStatus, emptyCustomer } from './customers/customer.model';
import { CustomerService } from './customers/customer.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  customers: Customer[] = [];
  selectedCustomer: Customer | null = null;
  editingCustomer: Customer | null = null;
  searchText = '';
  errorMessage = '';
  successMessage = '';
  loading = false;

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(80)]],
    lastName: ['', [Validators.required, Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(160)]],
    phone: ['', [Validators.required, Validators.maxLength(40)]],
    city: ['', [Validators.required, Validators.maxLength(80)]],
    status: ['ACTIVE' as CustomerStatus, [Validators.required]]
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly customerService: CustomerService
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading = true;
    this.customerService.list(this.searchText).subscribe({
      next: (customers) => {
        this.customers = customers;
        this.loading = false;
      },
      error: (error) => this.handleError(error)
    });
  }

  search(value: string): void {
    this.searchText = value;
    this.loadCustomers();
  }

  startCreate(): void {
    this.clearMessages();
    this.editingCustomer = null;
    this.selectedCustomer = null;
    this.form.reset(emptyCustomer);
  }

  startEdit(customer: Customer): void {
    this.clearMessages();
    this.editingCustomer = customer;
    this.selectedCustomer = customer;
    this.form.reset({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      city: customer.city,
      status: customer.status
    });
  }

  view(customer: Customer): void {
    this.selectedCustomer = customer;
  }

  save(): void {
    this.clearMessages();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload: Customer = this.form.getRawValue();
    const request = this.editingCustomer?.id
      ? this.customerService.update(this.editingCustomer.id, payload)
      : this.customerService.create(payload);

    request.subscribe({
      next: (savedCustomer) => {
        this.successMessage = this.editingCustomer ? 'Customer updated.' : 'Customer created.';
        this.editingCustomer = savedCustomer;
        this.selectedCustomer = savedCustomer;
        this.form.reset(savedCustomer);
        this.loadCustomers();
      },
      error: (error) => this.handleError(error)
    });
  }

  remove(customer: Customer): void {
    if (!customer.id || !confirm(`Delete ${customer.firstName} ${customer.lastName}?`)) {
      return;
    }

    this.clearMessages();
    this.customerService.delete(customer.id).subscribe({
      next: () => {
        this.successMessage = 'Customer deleted.';
        if (this.selectedCustomer?.id === customer.id) {
          this.selectedCustomer = null;
        }
        if (this.editingCustomer?.id === customer.id) {
          this.startCreate();
        }
        this.loadCustomers();
      },
      error: (error) => this.handleError(error)
    });
  }

  get formTitle(): string {
    return this.editingCustomer ? 'Edit customer' : 'New customer';
  }

  private handleError(error: unknown): void {
    this.loading = false;
    const apiError = error as { error?: { message?: string } };
    this.errorMessage = apiError.error?.message || 'Something went wrong. Check that the backend is running.';
  }

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
