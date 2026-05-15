import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import Layout from "./components/Layout";
import Bills from "./pages/Bills";
import CreateBill from "./pages/CreateBill";
import Customers from "./pages/Customers";
import Dashboard from "./pages/Dashboard";
import MonthlyBilling from "./pages/MonthlyBilling";
import Products from "./pages/Products";

const queryClient = new QueryClient();

export type Page =
  | "dashboard"
  | "products"
  | "customers"
  | "create-bill"
  | "bills"
  | "monthly";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={setCurrentPage} />;
      case "products":
        return <Products />;
      case "customers":
        return <Customers />;
      case "create-bill":
        return <CreateBill onSuccess={() => setCurrentPage("bills")} />;
      case "bills":
        return <Bills />;
      case "monthly":
        return <MonthlyBilling />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
        {renderPage()}
      </Layout>
      <Toaster />
    </QueryClientProvider>
  );
}
