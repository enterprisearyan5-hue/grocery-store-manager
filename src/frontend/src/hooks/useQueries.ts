import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BillItem } from "../backend";
import { useActor } from "./useActor";

export function useProducts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCustomers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCustomers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBills() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["bills"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBills();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      name,
      pricePerKg,
      category,
      unit,
    }: {
      name: string;
      pricePerKg: number;
      category: string;
      unit: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addProduct(name, pricePerKg, category, unit);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      name,
      pricePerKg,
      category,
      unit,
    }: {
      id: bigint;
      name: string;
      pricePerKg: number;
      category: string;
      unit: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateProduct(id, name, pricePerKg, category, unit);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteProduct(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useAddCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      name,
      phone,
      email,
    }: { name: string; phone: string; email: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.addCustomer(name, phone, email);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useUpdateCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      name,
      phone,
      email,
    }: { id: bigint; name: string; phone: string; email: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateCustomer(id, name, phone, email);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useDeleteCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteCustomer(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useCreateBill() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      customerId,
      items,
      taxPercent,
      billDate,
    }: {
      customerId: bigint;
      items: BillItem[];
      taxPercent: number;
      billDate: bigint;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createBill(customerId, items, taxPercent, billDate);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bills"] }),
  });
}
