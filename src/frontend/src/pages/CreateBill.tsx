import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CalendarDays,
  Loader2,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { BillItem } from "../backend";
import { useCreateBill, useCustomers, useProducts } from "../hooks/useQueries";

const WEIGHT_OPTIONS = [
  { label: "100g", grams: 100 },
  { label: "250g", grams: 250 },
  { label: "300g", grams: 300 },
  { label: "350g", grams: 350 },
  { label: "400g", grams: 400 },
  { label: "450g", grams: 450 },
  { label: "500g", grams: 500 },
  { label: "750g", grams: 750 },
  { label: "1kg", grams: 1000 },
  { label: "1.5kg", grams: 1500 },
  { label: "2kg", grams: 2000 },
  { label: "3kg", grams: 3000 },
  { label: "5kg", grams: 5000 },
];

const VOLUME_OPTIONS = [
  { label: "100ml", ml: 100 },
  { label: "250ml", ml: 250 },
  { label: "500ml", ml: 500 },
  { label: "1L", ml: 1000 },
  { label: "1.5L", ml: 1500 },
  { label: "2L", ml: 2000 },
  { label: "3L", ml: 3000 },
  { label: "5L", ml: 5000 },
];

const COUNT_OPTIONS = [
  { label: "1", count: 1 },
  { label: "2", count: 2 },
  { label: "3", count: 3 },
  { label: "4", count: 4 },
  { label: "5", count: 5 },
  { label: "6", count: 6 },
  { label: "8", count: 8 },
  { label: "10", count: 10 },
  { label: "12", count: 12 },
  { label: "20", count: 20 },
];

function fmt(n: number) {
  return `₹${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\.))/g, ",")}`;
}

function fmtQty(value: number, unit: string): string {
  if (unit === "L") {
    return value >= 1000 ? `${value / 1000}L` : `${value}ml`;
  }
  if (unit === "piece" || unit === "packet") {
    return `${value} ${unit}${value > 1 ? "s" : ""}`;
  }
  return value >= 1000 ? `${value / 1000}kg` : `${value}g`;
}

interface CreateBillProps {
  onSuccess: () => void;
}

export default function CreateBill({ onSuccess }: CreateBillProps) {
  const { data: products = [], isLoading: loadingProducts } = useProducts();
  const { data: customers = [], isLoading: loadingCustomers } = useCustomers();
  const createBill = useCreateBill();

  const [customerId, setCustomerId] = useState("");
  const [billDate, setBillDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [items, setItems] = useState<BillItem[]>([]);
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [taxPercent, setTaxPercent] = useState("5");

  const [selProductId, setSelProductId] = useState("");
  const [selWeight, setSelWeight] = useState("");

  const unitMap = useMemo(
    () =>
      Object.fromEntries(products.map((p) => [String(p.id), p.unit || "kg"])),
    [products],
  );

  const selectedProduct = products.find(
    (p) => Number(p.id) === Number(selProductId),
  );

  const productUnit = selectedProduct?.unit || "kg";
  const isLiquid = productUnit === "L";
  const isCounted = productUnit === "piece" || productUnit === "packet";

  const activeOptions = isCounted
    ? COUNT_OPTIONS
    : isLiquid
      ? VOLUME_OPTIONS
      : WEIGHT_OPTIONS;

  const selectedQtyObj = isCounted
    ? COUNT_OPTIONS.find((o) => o.count === Number.parseInt(selWeight))
    : isLiquid
      ? VOLUME_OPTIONS.find((v) => v.ml === Number.parseInt(selWeight))
      : WEIGHT_OPTIONS.find((w) => w.grams === Number.parseInt(selWeight));

  const previewPrice =
    selectedProduct && selectedQtyObj
      ? isCounted
        ? (selectedQtyObj as { count: number }).count *
          selectedProduct.pricePerKg
        : isLiquid
          ? ((selectedQtyObj as { ml: number }).ml / 1000) *
            selectedProduct.pricePerKg
          : ((selectedQtyObj as { grams: number }).grams / 1000) *
            selectedProduct.pricePerKg
      : null;

  function handleProductChange(id: string) {
    setSelProductId(id);
    setSelWeight("");
  }

  function addItem() {
    if (!selProductId || !selWeight) {
      toast.error("Select product and quantity");
      return;
    }
    if (!selectedProduct || !selectedQtyObj) return;

    let qty: number;
    let price: number;

    if (isCounted) {
      qty = (selectedQtyObj as { count: number }).count;
      price = qty * selectedProduct.pricePerKg;
    } else if (isLiquid) {
      qty = (selectedQtyObj as { ml: number }).ml;
      price = (qty / 1000) * selectedProduct.pricePerKg;
    } else {
      qty = (selectedQtyObj as { grams: number }).grams;
      price = (qty / 1000) * selectedProduct.pricePerKg;
    }

    const item: BillItem = {
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      weightGrams: BigInt(qty),
      pricePerKg: selectedProduct.pricePerKg,
      itemTotal: price,
    };
    setItems((prev) => [...prev, item]);
    setSelProductId("");
    setSelWeight("");
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  const subtotal = items.reduce((s, it) => s + it.itemTotal, 0);
  const taxAmt = taxEnabled
    ? subtotal * (Number.parseFloat(taxPercent) / 100)
    : 0;
  const grandTotal = subtotal + taxAmt;

  async function handleSave() {
    if (!customerId) {
      toast.error("Select a customer");
      return;
    }
    if (items.length === 0) {
      toast.error("Add at least one item");
      return;
    }
    if (!billDate) {
      toast.error("Select a bill date");
      return;
    }
    try {
      const dateMs = new Date(billDate).getTime();
      await createBill.mutateAsync({
        customerId: BigInt(customerId),
        items,
        taxPercent: taxEnabled ? Number.parseFloat(taxPercent) : 0,
        billDate: BigInt(dateMs) * BigInt(1_000_000),
      });
      toast.success("Bill saved successfully!");
      setCustomerId("");
      setBillDate(new Date().toISOString().split("T")[0]);
      setItems([]);
      setTaxEnabled(false);
      onSuccess();
    } catch {
      toast.error("Failed to save bill");
    }
  }

  const loading = loadingProducts || loadingCustomers;

  const qtyLabel = isCounted ? "Quantity" : isLiquid ? "Volume" : "Weight";
  const qtyPlaceholder = isCounted
    ? "Select quantity"
    : isLiquid
      ? "Select volume"
      : "Select weight";

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold">Create Bill</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Build a new bill for a customer
        </p>
      </div>

      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Customer &amp; Date</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="customer-select">Customer</Label>
                <Select value={customerId} onValueChange={setCustomerId}>
                  <SelectTrigger
                    id="customer-select"
                    data-ocid="create_bill.customer.select"
                  >
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={Number(c.id)} value={String(c.id)}>
                        {c.name} &mdash; {c.phone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bill-date">Bill Date</Label>
                <div className="relative">
                  <CalendarDays
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                  />
                  <Input
                    id="bill-date"
                    data-ocid="create_bill.bill_date.input"
                    type="date"
                    value={billDate}
                    onChange={(e) => setBillDate(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Add Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="space-y-1.5">
              <Label>Product</Label>
              <Select value={selProductId} onValueChange={handleProductChange}>
                <SelectTrigger data-ocid="create_bill.product.select">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={Number(p.id)} value={String(p.id)}>
                      {p.name} ({p.category})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>{qtyLabel}</Label>
              <Select value={selWeight} onValueChange={setSelWeight}>
                <SelectTrigger data-ocid="create_bill.weight.select">
                  <SelectValue placeholder={qtyPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {activeOptions.map((opt) => {
                    const qty =
                      "count" in opt
                        ? opt.count
                        : "ml" in opt
                          ? opt.ml
                          : opt.grams;
                    const price = selectedProduct
                      ? fmt(
                          isCounted
                            ? (opt as { count: number }).count *
                                selectedProduct.pricePerKg
                            : (qty / 1000) * selectedProduct.pricePerKg,
                        )
                      : null;
                    return (
                      <SelectItem key={qty} value={String(qty)}>
                        {opt.label}
                        {isCounted
                          ? ` ${productUnit}${(opt as { count: number }).count > 1 ? "s" : ""}`
                          : ""}
                        {price ? ` — ${price}` : ""}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Price</Label>
              <div className="h-10 flex items-center px-3 rounded-md border bg-muted/50 text-sm font-semibold text-primary">
                {previewPrice !== null ? fmt(previewPrice) : "—"}
              </div>
            </div>
          </div>

          <Button
            data-ocid="create_bill.add_item.primary_button"
            onClick={addItem}
            variant="outline"
            className="gap-2"
          >
            <Plus size={16} /> Add Item
          </Button>

          {items.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, i) => {
                  const itemUnit = unitMap[String(item.productId)] ?? "kg";
                  return (
                    <TableRow
                      key={`${Number(item.productId)}-${i}`}
                      data-ocid={`create_bill.item.${i + 1}`}
                    >
                      <TableCell className="text-muted-foreground">
                        {i + 1}
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.productName}
                      </TableCell>
                      <TableCell>
                        {fmtQty(Number(item.weightGrams), itemUnit)}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {fmt(item.pricePerKg)}/
                        {itemUnit === "piece" || itemUnit === "packet"
                          ? itemUnit
                          : itemUnit === "L"
                            ? "L"
                            : "kg"}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {fmt(item.itemTotal)}
                      </TableCell>
                      <TableCell>
                        <Button
                          data-ocid={`create_bill.delete_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => removeItem(i)}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="pt-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Switch
                data-ocid="create_bill.tax.switch"
                checked={taxEnabled}
                onCheckedChange={setTaxEnabled}
                id="tax-toggle"
              />
              <Label htmlFor="tax-toggle">Apply Tax</Label>
            </div>
            {taxEnabled && (
              <div className="flex items-center gap-2">
                <Input
                  data-ocid="create_bill.tax_percent.input"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(e.target.value)}
                  className="w-20 text-right"
                />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{fmt(subtotal)}</span>
            </div>
            {taxEnabled && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Tax ({taxPercent}%)
                </span>
                <span className="font-medium">{fmt(taxAmt)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between text-base font-bold">
              <span>Grand Total</span>
              <span className="text-primary">{fmt(grandTotal)}</span>
            </div>
          </div>

          <Button
            data-ocid="create_bill.save.primary_button"
            className="w-full gap-2"
            onClick={handleSave}
            disabled={createBill.isPending || items.length === 0 || !customerId}
          >
            {createBill.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingCart size={16} />
            )}
            {createBill.isPending ? "Saving..." : "Save Bill"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
