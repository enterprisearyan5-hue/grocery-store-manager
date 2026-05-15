import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  IndianRupee,
  Package,
  Plus,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import type { Page } from "../App";
import { useBills, useCustomers, useProducts } from "../hooks/useQueries";

function fmt(n: number) {
  return `₹${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\.))/g, ",")}`;
}

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { data: products = [], isLoading: loadingProducts } = useProducts();
  const { data: customers = [], isLoading: loadingCustomers } = useCustomers();
  const { data: bills = [], isLoading: loadingBills } = useBills();

  const totalSales = bills.reduce((s, b) => s + b.grandTotal, 0);

  const productRevenue: Record<
    string,
    { name: string; revenue: number; qty: number }
  > = {};
  for (const bill of bills) {
    for (const item of bill.items) {
      const key = item.productName;
      if (!productRevenue[key])
        productRevenue[key] = { name: item.productName, revenue: 0, qty: 0 };
      productRevenue[key].revenue += item.itemTotal;
      productRevenue[key].qty += Number(item.weightGrams);
    }
  }
  const topProducts = Object.values(productRevenue)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const loading = loadingProducts || loadingCustomers || loadingBills;

  const stats = [
    { label: "Total Sales", value: fmt(totalSales), icon: IndianRupee },
    { label: "Customers", value: customers.length.toString(), icon: Users },
    { label: "Products", value: products.length.toString(), icon: Package },
    { label: "Bills", value: bills.length.toString(), icon: Receipt },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Welcome back! Here&apos;s your store overview.
          </p>
        </div>
        <Button
          data-ocid="dashboard.create_bill.primary_button"
          onClick={() => onNavigate("create-bill")}
          className="gap-2"
        >
          <Plus size={16} /> New Bill
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="shadow-card border-border">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {s.label}
                  </p>
                  {loading ? (
                    <Skeleton className="h-7 w-24 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground mt-1">
                      {s.value}
                    </p>
                  )}
                </div>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "oklch(var(--accent))" }}
                >
                  <s.icon size={18} className="text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Top Products */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-primary" />
            <CardTitle className="text-base font-semibold">
              Top Products by Revenue
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {["s1", "s2", "s3"].map((k) => (
                <Skeleton key={k} className="h-10 w-full" />
              ))}
            </div>
          ) : topProducts.length === 0 ? (
            <div
              data-ocid="dashboard.products.empty_state"
              className="text-center py-10 text-muted-foreground text-sm"
            >
              No sales data yet. Create your first bill to see top products.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Total Weight</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topProducts.map((p, i) => (
                  <TableRow
                    key={p.name}
                    data-ocid={`dashboard.products.item.${i + 1}`}
                  >
                    <TableCell className="text-muted-foreground text-sm">
                      {i + 1}
                    </TableCell>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {(p.qty / 1000).toFixed(2)} kg
                    </TableCell>
                    <TableCell className="text-right font-semibold text-primary">
                      {fmt(p.revenue)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Recent Bills */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Recent Bills
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {["s1", "s2", "s3"].map((k) => (
                <Skeleton key={k} className="h-10 w-full" />
              ))}
            </div>
          ) : bills.length === 0 ? (
            <div
              data-ocid="dashboard.bills.empty_state"
              className="text-center py-10 text-muted-foreground text-sm"
            >
              No bills yet.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...bills]
                  .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
                  .slice(0, 5)
                  .map((bill, i) => (
                    <TableRow
                      key={Number(bill.id)}
                      data-ocid={`dashboard.bills.item.${i + 1}`}
                    >
                      <TableCell className="font-medium">
                        {bill.customerName}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {bill.items.length} items
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(
                          Number(bill.createdAt) / 1_000_000,
                        ).toLocaleDateString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {fmt(bill.grandTotal)}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <footer className="text-center text-xs text-muted-foreground pt-2 pb-4">
        &copy; {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-primary"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
