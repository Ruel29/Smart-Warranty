export interface Customer {
  id: number;
  mobileNumber: string;
  name: string;
  loyaltyPoints: number;
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  warrantyMonths: number;
  stock: number;
}

export interface Category {
  id: number;
  name: string;
  isDefault: boolean;
}

export interface Transaction {
  id: number;
  customerId: number | null;
  totalAmount: number;
  type: 'PURCHASE' | 'RETURN';
  categoryId: number | null;
  createdAt: string;
  items?: TransactionItem[];
}

export interface TransactionItem {
  id: number;
  transactionId: number;
  productId: number;
  quantity: number;
  priceAtPurchase: number;
  warrantyEndDate: string | null;
  productName?: string;
}

export interface CartItem extends Product {
  quantity: number;
}
