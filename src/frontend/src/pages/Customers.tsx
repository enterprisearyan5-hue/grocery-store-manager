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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  ArrowLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Customer } from "../backend";
import {
  useAddCustomer,
  useBills,
  useCustomers,
  useDeleteCustomer,
  useUpdateCustomer,
} from "../hooks/useQueries";

function fmt(n: number) {
  return `₹${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\.))/g, ",")}`;
}

function fmtDate(nanos: bigint) {
  return new Date(Number(nanos) / 1_000_000).toLocaleDateString("en-IN");
}

export default function Customers() {
  const { data: customers = [], isLoading } = useCustomers();
  const { data: bills = [] } = useBills();
  const addCustomer = useAddCustomer();
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  function openAdd() {
    setEditTarget(null);
    setName("");
    setPhone("");
    setEmail("");
    setModalOpen(true);
  }

  function openEdit(c: Customer) {
    setEditTarget(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email);
    setModalOpen(true);
  }

  async function handleSave() {
    if (!name.trim() || !phone.trim()) {
      toast.error("Name and phone are required");
      return;
    }
    try {
      if (editTarget) {
        await updateCustomer.mutateAsync({
          id: editTarget.id,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
        });
        toast.success("Customer updated");
      } else {
        await addCustomer.mutateAsync({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
        });
        toast.success("Customer added");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteCustomer.mutateAsync(deleteTarget.id);
      toast.success("Customer deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete");
    }
  }

  const customerBills = viewCustomer
    ? bills.filter((b) => b.customerId === viewCustomer.id)
    : [];

  const isSaving = addCustomer.isPending || updateCustomer.isPending;

  if (viewCustomer) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewCustomer(null)}
            data-ocid="customers.back_button"
          >
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h2 className="text-2xl font-bold">{viewCustomer.name}</h2>
            <p className="text-sm text-muted-foreground">
              {viewCustomer.phone} &middot; {viewCustomer.email}
            </p>
          </div>
        </div>

        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Purchase History</CardTitle>
          </CardHeader>
          <CardContent>
            {customerBills.length === 0 ? (
              <div
                data-ocid="customers.history.empty_state"
                className="text-center py-10 text-muted-foreground text-sm"
              >
                No bills found for this customer.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Bill #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...customerBills]
                    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
                    .map((bill, i) => (
                      <TableRow
                        key={Number(bill.id)}
                        data-ocid={`customers.history.item.${i + 1}`}
                      >
                        <TableCell className="text-muted-foreground">
                          #{Number(bill.id)}
                        </TableCell>
                        <TableCell>{fmtDate(bill.createdAt)}</TableCell>
                        <TableCell>{bill.items.length} items</TableCell>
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

        <div className="bg-accent rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Total Spent</p>
          <p className="text-2xl font-bold text-primary">
            {fmt(customerBills.reduce((s, b) => s + b.grandTotal, 0))}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Customers</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your customer database
          </p>
        </div>
        <Button
          data-ocid="customers.add.primary_button"
          onClick={openAdd}
          className="gap-2"
        >
          <Plus size={16} /> Add Customer
        </Button>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {["s1", "s2", "s3"].map((k) => (
                <Skeleton key={k} className="h-12 w-full" />
              ))}
            </div>
          ) : customers.length === 0 ? (
            <div
              data-ocid="customers.empty_state"
              className="flex flex-col items-center justify-center py-16 text-muted-foreground"
            >
              <Users size={40} className="mb-3 opacity-30" />
              <p className="font-medium">No customers yet</p>
              <p className="text-sm">Add your first customer to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Bills</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((c, i) => (
                  <TableRow
                    key={Number(c.id)}
                    data-ocid={`customers.item.${i + 1}`}
                    className="cursor-pointer"
                    onClick={() => setViewCustomer(c)}
                  >
                    <TableCell className="text-muted-foreground">
                      {i + 1}
                    </TableCell>
                    <TableCell className="font-medium">
                      <span className="flex items-center gap-1">
                        {c.name}{" "}
                        <ChevronRight
                          size={12}
                          className="text-muted-foreground"
                        />
                      </span>
                    </TableCell>
                    <TableCell>{c.phone}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {c.email || "—"}
                    </TableCell>
                    <TableCell>
                      {bills.filter((b) => b.customerId === c.id).length}
                    </TableCell>
                    <TableCell
                      className="text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          data-ocid={`customers.edit_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEdit(c)}
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          data-ocid={`customers.delete_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(c)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent data-ocid="customers.modal">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Customer" : "Add Customer"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="cust-name">Full Name</Label>
              <Input
                data-ocid="customers.name.input"
                id="cust-name"
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cust-phone">Phone Number</Label>
              <Input
                data-ocid="customers.phone.input"
                id="cust-phone"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cust-email">Email (optional)</Label>
              <Input
                data-ocid="customers.email.input"
                id="cust-email"
                type="email"
                placeholder="e.g. rahul@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="customers.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              data-ocid="customers.save_button"
            >
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="customers.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer?</AlertDialogTitle>
            <AlertDialogDescription>
              Delete <strong>{deleteTarget?.name}</strong>? This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="customers.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="customers.delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
