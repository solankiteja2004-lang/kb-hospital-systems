"use client";

import Link from "next/link";
import React, { useState } from "react";
import { formatDateTime } from "@/lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface AdminPaymentsClientProps {
  initialData: {
    stats: {
      totalCount: number;
      successCount: number;
      pendingCount: number;
      failedCount: number;
      totalRevenue: number;
    };
    payments: PaymentRecord[];
  };
}

export const AdminPaymentsClient: React.FC<AdminPaymentsClientProps> = ({
  initialData,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const payments = initialData?.payments || [];
  const stats = initialData?.stats || {
    totalCount: 0,
    successCount: 0,
    pendingCount: 0,
    failedCount: 0,
    totalRevenue: 0,
  };

  // Filtered Payments
  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.paymentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.orderId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || payment.paymentStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Export to CSV Function
  const exportToCSV = () => {
    const headers = [
      "Payment ID",
      "Order ID",
      "Patient Name",
      "Patient Email",
      "Doctor Name",
      "Amount (INR)",
      "Payment Method",
      "Status",
      "Date",
    ];

    const rows = filteredPayments.map((p) => [
      p.paymentId,
      p.orderId,
      p.patientName,
      p.patientEmail,
      p.doctorName,
      p.amount,
      p.paymentMethod,
      p.paymentStatus,
      new Date(p.createdAt).toLocaleString(),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `KB_Hospital_Payments_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Financial Metrics Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Revenue (INR)
          </span>
          <p className="text-2xl font-extrabold text-[#0066FF] mt-1">
            ₹{stats.totalRevenue.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Successful Transactions
          </span>
          <p className="text-2xl font-extrabold text-[#00D285] mt-1">
            {stats.successCount}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Pending / Failed
          </span>
          <p className="text-2xl font-extrabold text-amber-500 mt-1">
            {stats.pendingCount + stats.failedCount}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Orders Processed
          </span>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">
            {stats.totalCount}
          </p>
        </div>
      </div>

      {/* Search, Status Filters & Export Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-1">
          <Input
            type="text"
            placeholder="Search patient, doctor, order or payment ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-10 text-xs border-slate-200 bg-slate-50 focus:bg-white text-slate-800 w-full sm:w-80"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 text-xs border border-slate-200 rounded-lg bg-slate-50 px-3 font-semibold text-slate-700 outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Success">Success</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <Button
            onClick={exportToCSV}
            variant="outline"
            className="border-slate-300 text-slate-700 hover:bg-slate-50 text-xs py-2 px-4 rounded-xl flex items-center gap-1.5"
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export Excel (CSV)
          </Button>

          <Button
            onClick={() => {
              if (typeof window !== "undefined") window.print();
            }}
            className="bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs py-2 px-4 rounded-xl flex items-center gap-1.5"
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print / PDF Report
          </Button>
        </div>
      </div>

      {/* Admin Transactions Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
            <tr>
              <th className="py-3.5 px-4">Transaction Date</th>
              <th className="py-3.5 px-4">Patient</th>
              <th className="py-3.5 px-4">Doctor</th>
              <th className="py-3.5 px-4">Razorpay Payment ID</th>
              <th className="py-3.5 px-4">Method</th>
              <th className="py-3.5 px-4">Amount</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredPayments.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No matching payment transactions found.
                </td>
              </tr>
            ) : (
              filteredPayments.map((payment) => (
                <tr key={payment.$id} className="hover:bg-slate-50 transition-all">
                  <td className="py-3.5 px-4 font-medium text-slate-800">
                    {formatDateTime(payment.createdAt).dateTime}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900">{payment.patientName}</p>
                    <p className="text-[11px] text-slate-400">{payment.patientEmail}</p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    {payment.doctorName}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                    {payment.paymentId}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-600">
                    {payment.paymentMethod}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    ₹{payment.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        payment.paymentStatus === "Success"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : payment.paymentStatus === "Pending"
                          ? "bg-amber-100 text-amber-800 border border-amber-300"
                          : "bg-rose-100 text-rose-800 border border-rose-300"
                      }`}
                    >
                      {payment.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="h-8 border-[#0066FF] text-[#0066FF] hover:bg-blue-50 text-[11px] font-semibold rounded-lg"
                    >
                      <Link href={`/payments/${payment.$id}/invoice`}>
                        Invoice
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
