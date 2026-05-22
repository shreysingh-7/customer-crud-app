export type CustomerStatus = 'ACTIVE' | 'INACTIVE';

export interface Customer {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  status: CustomerStatus;
  createdAt?: string;
  updatedAt?: string;
}

export const emptyCustomer: Customer = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  city: '',
  status: 'ACTIVE'
};
