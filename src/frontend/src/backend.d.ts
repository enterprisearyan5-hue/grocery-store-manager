import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BillItem {
    itemTotal: number;
    pricePerKg: number;
    productId: bigint;
    productName: string;
    weightGrams: bigint;
}
export interface Customer {
    id: bigint;
    name: string;
    createdAt: bigint;
    email: string;
    phone: string;
}
export interface Product {
    id: bigint;
    name: string;
    createdAt: bigint;
    unit: string;
    pricePerKg: number;
    category: string;
}
export interface Bill {
    id: bigint;
    customerName: string;
    taxPercent: number;
    createdAt: bigint;
    grandTotal: number;
    customerId: bigint;
    items: Array<BillItem>;
    taxAmount: number;
    subtotal: number;
}
export interface backendInterface {
    addCustomer(name: string, phone: string, email: string): Promise<Customer>;
    addProduct(name: string, pricePerKg: number, category: string, unit: string): Promise<Product>;
    createBill(customerId: bigint, items: Array<BillItem>, taxPercent: number, billDate: bigint): Promise<Bill>;
    deleteCustomer(id: bigint): Promise<void>;
    deleteProduct(id: bigint): Promise<void>;
    getBill(id: bigint): Promise<Bill>;
    getBills(): Promise<Array<Bill>>;
    getCustomer(id: bigint): Promise<Customer>;
    getCustomers(): Promise<Array<Customer>>;
    getProduct(id: bigint): Promise<Product>;
    getProducts(): Promise<Array<Product>>;
    updateCustomer(id: bigint, name: string, phone: string, email: string): Promise<Customer>;
    updateProduct(id: bigint, name: string, pricePerKg: number, category: string, unit: string): Promise<Product>;
}
