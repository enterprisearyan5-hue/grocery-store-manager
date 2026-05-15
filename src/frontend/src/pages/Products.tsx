import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Loader2, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend";
import {
  useAddProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "../hooks/useQueries";

const CATEGORIES = [
  "Vegetables",
  "Fruits",
  "Dairy",
  "Meat",
  "Grains",
  "Spices",
  "Other",
];

const WEIGHT_PRESETS = [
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
];

const VOLUME_PRESETS = [
  { label: "100ml", ml: 100 },
  { label: "250ml", ml: 250 },
  { label: "500ml", ml: 500 },
  { label: "1L", ml: 1000 },
  { label: "1.5L", ml: 1500 },
  { label: "2L", ml: 2000 },
];

const COUNT_PRESETS = [1, 2, 3, 5, 10];

function fmt(n: number) {
  return `₹${n.toFixed(2)}`;
}

const categoryColors: Record<string, string> = {
  Vegetables: "bg-green-100 text-green-700",
  Fruits: "bg-yellow-100 text-yellow-700",
  Dairy: "bg-blue-100 text-blue-700",
  Meat: "bg-red-100 text-red-700",
  Grains: "bg-amber-100 text-amber-700",
  Spices: "bg-orange-100 text-orange-700",
  Other: "bg-gray-100 text-gray-700",
};

const unitBadge: Record<string, string> = {
  kg: "bg-stone-100 text-stone-700",
  L: "bg-cyan-100 text-cyan-700",
  piece: "bg-purple-100 text-purple-700",
  packet: "bg-pink-100 text-pink-700",
};

const unitLabel: Record<string, string> = {
  kg: "per kg",
  L: "per L",
  piece: "per piece",
  packet: "per packet",
};

const priceLabel: Record<string, string> = {
  kg: "Price per kg (₹)",
  L: "Price per litre (₹)",
  piece: "Price per piece (₹)",
  packet: "Price per packet (₹)",
};

export default function Products() {
  const { data: products = [], isLoading } = useProducts();
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("kg");

  function openAdd() {
    setEditTarget(null);
    setName("");
    setPrice("");
    setCategory("");
    setUnit("kg");
    setModalOpen(true);
  }

  function openEdit(p: Product) {
    setEditTarget(p);
    setName(p.name);
    setPrice(p.pricePerKg.toString());
    setCategory(p.category);
    setUnit(p.unit || "kg");
    setModalOpen(true);
  }

  async function handleSave() {
    if (!name.trim() || !price || !category) {
      toast.error("Please fill all fields");
      return;
    }
    const priceNum = Number.parseFloat(price);
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      toast.error("Invalid price");
      return;
    }
    try {
      if (editTarget) {
        await updateProduct.mutateAsync({
          id: editTarget.id,
          name: name.trim(),
          pricePerKg: priceNum,
          category,
          unit,
        });
        toast.success("Product updated");
      } else {
        await addProduct.mutateAsync({
          name: name.trim(),
          pricePerKg: priceNum,
          category,
          unit,
        });
        toast.success("Product added");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save product");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteProduct.mutateAsync(deleteTarget.id);
      toast.success("Product deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete");
    }
  }

  const isSaving = addProduct.isPending || updateProduct.isPending;
  const priceNum = Number.parseFloat(price);
  const isLiquid = unit === "L";
  const isCounted = unit === "piece" || unit === "packet";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Products</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your grocery product catalog
          </p>
        </div>
        <Button
          data-ocid="products.add.primary_button"
          onClick={openAdd}
          className="gap-2"
        >
          <Plus size={16} /> Add Product
        </Button>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {["s1", "s2", "s3", "s4"].map((k) => (
                <Skeleton key={k} className="h-12 w-full" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div
              data-ocid="products.empty_state"
              className="flex flex-col items-center justify-center py-16 text-muted-foreground"
            >
              <Package size={40} className="mb-3 opacity-30" />
              <p className="font-medium">No products yet</p>
              <p className="text-sm">Add your first product to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead className="text-right">Price/unit</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p, i) => {
                  const u = p.unit || "kg";
                  return (
                    <TableRow
                      key={Number(p.id)}
                      data-ocid={`products.item.${i + 1}`}
                    >
                      <TableCell className="text-muted-foreground text-sm">
                        {i + 1}
                      </TableCell>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${categoryColors[p.category] ?? categoryColors.Other}`}
                        >
                          {p.category}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            unitBadge[u] ?? unitBadge.kg
                          }`}
                        >
                          {unitLabel[u] ?? `per ${u}`}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {fmt(p.pricePerKg)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            data-ocid={`products.edit_button.${i + 1}`}
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEdit(p)}
                          >
                            <Pencil size={14} />
                          </Button>
                          <Button
                            data-ocid={`products.delete_button.${i + 1}`}
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(p)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent data-ocid="products.modal" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Product" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="prod-name">Product Name</Label>
              <Input
                data-ocid="products.name.input"
                id="prod-name"
                placeholder="e.g. Tomato"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-price">
                {priceLabel[unit] ?? `Price per ${unit} (₹)`}
              </Label>
              <Input
                data-ocid="products.price.input"
                id="prod-price"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 80"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger data-ocid="products.category.select">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Unit</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger data-ocid="products.unit.select">
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">Per Kilogram (kg)</SelectItem>
                  <SelectItem value="L">Per Litre (L)</SelectItem>
                  <SelectItem value="piece">Per Piece</SelectItem>
                  <SelectItem value="packet">Per Packet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {!Number.isNaN(priceNum) && priceNum > 0 && (
              <div
                className="rounded-lg p-3 mt-2"
                style={{ background: "oklch(var(--accent))" }}
              >
                <p
                  className="text-xs font-semibold mb-2"
                  style={{ color: "oklch(var(--accent-foreground))" }}
                >
                  Price Calculator Preview
                </p>
                {isCounted ? (
                  <div className="grid grid-cols-5 gap-1.5">
                    {COUNT_PRESETS.map((count) => (
                      <div
                        key={count}
                        className="bg-white rounded-md p-2 text-center shadow-xs"
                      >
                        <p className="text-xs text-muted-foreground">
                          {count} {unit}
                        </p>
                        <p className="text-xs font-semibold text-primary">
                          {fmt(count * priceNum)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5">
                    {isLiquid
                      ? VOLUME_PRESETS.map((v) => (
                          <div
                            key={v.label}
                            className="bg-white rounded-md p-2 text-center shadow-xs"
                          >
                            <p className="text-xs text-muted-foreground">
                              {v.label}
                            </p>
                            <p className="text-xs font-semibold text-primary">
                              {fmt((v.ml / 1000) * priceNum)}
                            </p>
                          </div>
                        ))
                      : WEIGHT_PRESETS.map((w) => (
                          <div
                            key={w.label}
                            className="bg-white rounded-md p-2 text-center shadow-xs"
                          >
                            <p className="text-xs text-muted-foreground">
                              {w.label}
                            </p>
                            <p className="text-xs font-semibold text-primary">
                              {fmt((w.grams / 1000) * priceNum)}
                            </p>
                          </div>
                        ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="products.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              data-ocid="products.save_button"
            >
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isSaving ? "Saving..." : "Save Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="products.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.name}</strong>? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="products.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="products.delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteProduct.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
