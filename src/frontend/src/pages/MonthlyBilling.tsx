import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CalendarDays, Printer, User } from "lucide-react";
import { useState } from "react";
import { useBills, useCustomers } from "../hooks/useQueries";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function fmt(n: number) {
  return `₹${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\.))/g, ",")}`;
}

function fmtDate(nanos: bigint) {
  return new Date(Number(nanos) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtQtyFromGrams(grams: number): string {
  if (grams >= 1000) {
    return `${grams / 1000} kg`;
  }
  return `${grams} g`;
}

function getDaysInMonth(month: number, year: number) {
  return new Date(year, month + 1, 0).getDate();
}

export default function MonthlyBilling() {
  const { data: bills = [], isLoading } = useBills();
  useCustomers(); // prefetch

  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth()));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [selectedDay, setSelectedDay] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState("all");

  const rawYears: number[] = Array.from(
    new Set(
      bills.map((b) => new Date(Number(b.createdAt) / 1_000_000).getFullYear()),
    ),
  ).sort((a: number, b: number) => b - a);
  if (!rawYears.includes(now.getFullYear()))
    rawYears.unshift(now.getFullYear());

  const daysInMonth = getDaysInMonth(
    Number.parseInt(month),
    Number.parseInt(year),
  );
  const dayOptions = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Reset selected day when month/year changes if out of range
  const safeSelectedDay =
    selectedDay !== "all" && Number(selectedDay) > daysInMonth
      ? "all"
      : selectedDay;

  const filtered = bills.filter((b) => {
    const d = new Date(Number(b.createdAt) / 1_000_000);
    const matchesMonth =
      d.getMonth() === Number.parseInt(month) &&
      d.getFullYear() === Number.parseInt(year);
    const matchesDay =
      safeSelectedDay === "all" ||
      d.getDate() === Number.parseInt(safeSelectedDay);
    return matchesMonth && matchesDay;
  });

  const byCustomer: Record<
    string,
    { name: string; bills: typeof bills; total: number }
  > = {};
  for (const bill of filtered) {
    const key = String(bill.customerId);
    if (!byCustomer[key])
      byCustomer[key] = { name: bill.customerName, bills: [], total: 0 };
    byCustomer[key].bills.push(bill);
    byCustomer[key].total += bill.grandTotal;
  }

  const allCustomerGroups = Object.entries(byCustomer)
    .map(([key, val]) => ({ key, ...val }))
    .sort((a, b) => b.total - a.total);

  const customerGroups =
    selectedCustomer === "all"
      ? allCustomerGroups
      : allCustomerGroups.filter((g) => g.key === selectedCustomer);

  const grandTotal = customerGroups.reduce((s, g) => s + g.total, 0);

  const dateLabel =
    safeSelectedDay === "all"
      ? `${MONTHS[Number.parseInt(month)]} ${year}`
      : `${safeSelectedDay} ${MONTHS[Number.parseInt(month)]} ${year}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold">Monthly Billing</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            View bills grouped by month and customer
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 no-print"
          onClick={() => window.print()}
          data-ocid="monthly.print_button"
        >
          <Printer size={14} /> Print / Export
        </Button>
      </div>

      <Card className="shadow-card no-print">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <CalendarDays size={16} className="text-muted-foreground" />
              <span className="text-sm font-medium">Filter:</span>
            </div>
            {/* Month */}
            <Select
              value={month}
              onValueChange={(v) => {
                setMonth(v);
                setSelectedDay("all");
              }}
            >
              <SelectTrigger data-ocid="monthly.month.select" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m) => (
                  <SelectItem key={m} value={String(MONTHS.indexOf(m))}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Year */}
            <Select
              value={year}
              onValueChange={(v) => {
                setYear(v);
                setSelectedDay("all");
              }}
            >
              <SelectTrigger data-ocid="monthly.year.select" className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {rawYears.map((y: number) => (
                  <SelectItem key={y} value={String(y)}>
                    {String(y)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Day */}
            <Select value={safeSelectedDay} onValueChange={setSelectedDay}>
              <SelectTrigger data-ocid="monthly.day.select" className="w-28">
                <SelectValue placeholder="All Dates" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                {dayOptions.map((d) => (
                  <SelectItem key={d} value={String(d)}>
                    {d} {MONTHS[Number.parseInt(month)].slice(0, 3)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Customer */}
            <div className="flex items-center gap-2">
              <User size={16} className="text-muted-foreground" />
              <Select
                value={selectedCustomer}
                onValueChange={setSelectedCustomer}
              >
                <SelectTrigger
                  data-ocid="monthly.customer.select"
                  className="w-44"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  {allCustomerGroups.map((g) => (
                    <SelectItem key={g.key} value={g.key}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="hidden print-only text-center pb-4">
        <h3 className="text-xl font-bold">
          GreenGrocer &mdash; Monthly Billing
        </h3>
        <p className="text-sm">{dateLabel}</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {["s1", "s2"].map((k) => (
            <Skeleton key={k} className="h-32 w-full" />
          ))}
        </div>
      ) : customerGroups.length === 0 ? (
        <div
          data-ocid="monthly.empty_state"
          className="flex flex-col items-center justify-center py-16 text-muted-foreground"
        >
          <CalendarDays size={40} className="mb-3 opacity-30" />
          <p className="font-medium">
            No bills for {dateLabel}
            {selectedCustomer !== "all" && " for selected customer"}
          </p>
          <p className="text-sm">
            Try selecting a different month, year, date, or customer
          </p>
        </div>
      ) : (
        <>
          {customerGroups.map((group, gi) => (
            <Card
              key={group.key}
              className="shadow-card"
              data-ocid={`monthly.item.${gi + 1}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{group.name}</CardTitle>
                  <span className="text-sm font-bold text-primary">
                    {fmt(group.total)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">Bill #</TableHead>
                      <TableHead className="w-28">Date</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Rate</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.bills
                      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
                      .map((bill) => (
                        <>
                          {/* Bill header row */}
                          <TableRow
                            key={`bill-header-${Number(bill.id)}`}
                            className="bg-muted/40 border-t-2 border-border"
                          >
                            <TableCell className="font-semibold text-foreground py-2">
                              #{Number(bill.id)}
                            </TableCell>
                            <TableCell className="text-muted-foreground py-2 text-xs">
                              {fmtDate(bill.createdAt)}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground py-2">
                              {bill.items.length} item
                              {bill.items.length !== 1 ? "s" : ""}
                            </TableCell>
                            <TableCell colSpan={2} className="py-2" />
                            <TableCell className="text-right font-bold text-primary py-2">
                              {fmt(bill.grandTotal)}
                            </TableCell>
                          </TableRow>
                          {/* Item sub-rows */}
                          {bill.items.map((item, itemIdx) => (
                            <TableRow
                              key={`bill-${Number(bill.id)}-item-${itemIdx}`}
                              className="hover:bg-transparent border-b border-border/40"
                            >
                              <TableCell className="py-1.5" />
                              <TableCell className="py-1.5" />
                              <TableCell className="py-1.5 pl-4 text-sm">
                                <span className="text-muted-foreground mr-1">
                                  ↳
                                </span>
                                {item.productName}
                              </TableCell>
                              <TableCell className="text-right py-1.5 text-sm text-muted-foreground">
                                {fmtQtyFromGrams(Number(item.weightGrams))}
                              </TableCell>
                              <TableCell className="text-right py-1.5 text-sm text-muted-foreground">
                                {fmt(item.pricePerKg)}/kg
                              </TableCell>
                              <TableCell className="text-right py-1.5 text-sm font-medium">
                                {fmt(item.itemTotal)}
                              </TableCell>
                            </TableRow>
                          ))}
                          {/* Bill subtotal/tax row if tax applied */}
                          {bill.taxAmount > 0 && (
                            <TableRow
                              key={`bill-tax-${Number(bill.id)}`}
                              className="border-b border-border/40"
                            >
                              <TableCell className="py-1" />
                              <TableCell className="py-1" />
                              <TableCell
                                colSpan={3}
                                className="text-right py-1 text-xs text-muted-foreground"
                              >
                                Tax ({bill.taxPercent}%)
                              </TableCell>
                              <TableCell className="text-right py-1 text-xs text-muted-foreground">
                                +{fmt(bill.taxAmount)}
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}

          <Card
            className="shadow-card"
            style={{ background: "oklch(var(--accent))" }}
          >
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {selectedCustomer === "all"
                      ? safeSelectedDay === "all"
                        ? "Month Total"
                        : "Day Total"
                      : "Customer Total"}{" "}
                    &mdash; {dateLabel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {customerGroups.reduce((s, g) => s + g.bills.length, 0)}{" "}
                    bills
                    {selectedCustomer === "all" &&
                      ` · ${customerGroups.length} customers`}
                  </p>
                </div>
                <p className="text-2xl font-bold text-primary">
                  {fmt(grandTotal)}
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
