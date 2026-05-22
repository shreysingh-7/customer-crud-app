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
  isDark = true;

  /** Alert-dialog state for delete confirmation */
  deleteTarget: Customer | null = null;

  /** Toast list */
  toasts: { id: number; message: string; type: 'success' | 'error' }[] = [];
  private toastId = 0;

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
    this.isDark = document.documentElement.classList.contains('dark');
    this.loadCustomers();
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    document.documentElement.classList.toggle('dark', this.isDark);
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
        this.showToast(this.editingCustomer ? 'Customer updated successfully.' : 'Customer created successfully.', 'success');
        this.editingCustomer = savedCustomer;
        this.selectedCustomer = savedCustomer;
        this.form.reset(savedCustomer);
        this.loadCustomers();
      },
      error: (error) => this.handleError(error)
    });
  }

  /** Opens the delete confirmation dialog */
  confirmDelete(customer: Customer): void {
    this.deleteTarget = customer;
  }

  /** Cancels the delete dialog */
  cancelDelete(): void {
    this.deleteTarget = null;
  }

  /** Executes the deletion after dialog confirmation */
  executeDelete(): void {
    const customer = this.deleteTarget;
    if (!customer?.id) return;

    this.deleteTarget = null;
    this.clearMessages();
    this.customerService.delete(customer.id).subscribe({
      next: () => {
        this.showToast('Customer deleted.', 'success');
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

  /** Keep the old remove method as a passthrough */
  remove(customer: Customer): void {
    this.confirmDelete(customer);
  }

  get formTitle(): string {
    return this.editingCustomer ? 'Edit customer' : 'New customer';
  }

  showToast(message: string, type: 'success' | 'error'): void {
    const id = ++this.toastId;
    this.toasts.push({ id, message, type });
    setTimeout(() => this.dismissToast(id), 4000);
  }

  dismissToast(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }

  private handleError(error: unknown): void {
    this.loading = false;
    const apiError = error as { error?: { message?: string } };
    const message = apiError.error?.message || 'Something went wrong. Check that the backend is running.';
    this.showToast(message, 'error');
  }

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
