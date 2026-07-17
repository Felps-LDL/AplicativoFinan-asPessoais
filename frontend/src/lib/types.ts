export interface Category {
  id: string;
  name: string;
  color: string | null;
  icon: string | null;
}

export interface Expense {
  id: string;
  description: string;
  amount: string;
  date: string;
  categoryId: string;
  category: Category;
  paymentMethod: string | null;
}

export interface Income {
  id: string;
  description: string;
  amount: string;
  date: string;
  source: string | null;
}

export interface Installment {
  id: string;
  purchaseId: string;
  number: number;
  amount: string;
  dueDate: string;
  paid: boolean;
}

export interface InstallmentPurchase {
  id: string;
  description: string;
  totalAmount: string;
  installmentsCount: number;
  firstDueDate: string;
  categoryId: string;
  category: Category;
  installments: Installment[];
}
