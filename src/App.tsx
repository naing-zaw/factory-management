import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { StoreProvider } from './contexts/StoreContext';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/Login';
import { TracePage } from './pages/Trace';
import { DashboardPage } from './pages/operations/Dashboard';
import { ProcurementPage } from './pages/operations/Procurement';
import { InventoryPage } from './pages/operations/Inventory';
import { ProductsPage } from './pages/operations/Products';
import { ProductionPage } from './pages/operations/Production';
import { QcPage } from './pages/operations/Qc';
import { WastagePage } from './pages/operations/Wastage';
import { CustomersPage } from './pages/commercial/Customers';
import { OrdersPage } from './pages/commercial/Orders';
import { OrderNewPage } from './pages/commercial/OrderNew';
import { BillingPage } from './pages/commercial/Billing';
import { InvoiceDetailPage } from './pages/commercial/InvoiceDetail';
import { BackupPage } from './pages/system/Backup';
import { UsersPage } from './pages/system/Users';
import { FactoryProfilePage } from './pages/system/FactoryProfile';

export function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/procurement" element={<ProcurementPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/production" element={<ProductionPage />} />
            <Route path="/qc" element={<QcPage />} />
            <Route path="/wastage" element={<WastagePage />} />
            <Route path="/trace/:code" element={<TracePage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/new" element={<OrderNewPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/billing/invoices/:invoiceId" element={<InvoiceDetailPage />} />
            <Route path="/backup" element={<BackupPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/factory-profile" element={<FactoryProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" toastOptions={{ style: { fontFamily: 'Inter, "Noto Sans Myanmar", sans-serif', fontSize: 13 } }} />
    </StoreProvider>);

}