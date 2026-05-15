import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Printer, Receipt } from "lucide-react";
import { useState } from "react";
import type { Bill } from "../backend";
import { useBills } from "../hooks/useQueries";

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

export default function Bills() {
  const { data: bills = [], isLoading } = useBills();
  const [selected, setSelected] = useState<Bill | null>(null);

  if (selected) {
    return (
      <div className="space-y-6 max-w-2xl" id="bill-print-area">
        <div className="flex items-center gap-3 no-print">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelected(null)}
            data-ocid="bills.back_button"
          >
            <ArrowLeft size={16} />
          </Button>
          <h2 className="text-xl font-bold">Bill #{Number(selected.id)}</h2>
          <Button
            variant="outline"
            size="sm"
            className="ml-auto gap-2 no-print"
            onClick={() => window.print()}
            data-ocid="bills.print_button"
          >
            <Printer size={14} /> Print
          </Button>
        </div>

        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Bill Receipt</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  #{Number(selected.id)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{selected.customerName}</p>
                <p className="text-xs text-muted-foreground">
                  {fmtDate(selected.createdAt)}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Weight</TableHead>
                  <TableHead className="text-right">Rate/kg</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selected.items.map((item, i) => (
                  <TableRow key={`${Number(item.productId)}-${i}`}>
                    <TableCell className="font-medium">
                      {item.productName}
                    </TableCell>
                    <TableCell>
                      {Number(item.weightGrams) >= 1000
                        ? `${Number(item.weightGrams) / 1000}kg`
                        : `${Number(item.weightGrams)}g`}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {fmt(item.pricePerKg)}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {fmt(item.itemTotal)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <Separator />

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{fmt(selected.subtotal)}</span>
              </div>
              {selected.taxPercent > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Tax ({selected.taxPercent}%)
                  </span>
                  <span>{fmt(selected.taxAmount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>Grand Total</span>
                <span className="text-primary">{fmt(selected.grandTotal)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Bills</h2>
        <p className="text-sm text-muted-foreground mt-0.5">All saved bills</p>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {["s1", "s2", "s3"].map((k) => (
                <Skeleton key={k} className="h-12 w-full" />
              ))}
            </div>
          ) : bills.length === 0 ? (
            <div
              data-ocid="bills.empty_state"
              className="flex flex-col items-center justify-center py-16 text-muted-foreground"
            >
              <Receipt size={40} className="mb-3 opacity-30" />
              <p className="font-medium">No bills yet</p>
              <p className="text-sm">Create your first bill to see it here</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bill #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...bills]
                  .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
                  .map((bill, i) => (
                    <TableRow
                      key={Number(bill.id)}
                      data-ocid={`bills.item.${i + 1}`}
                      className="cursor-pointer hover:bg-muted/40"
                      onClick={() => setSelected(bill)}
                    >
                      <TableCell className="text-muted-foreground">
                        #{Number(bill.id)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {bill.customerName}
                      </TableCell>
                      <TableCell>{bill.items.length}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {fmtDate(bill.createdAt)}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-primary">
                        {fmt(bill.grandTotal)}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
