"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import styles from "./invoice.module.css"; // Will create this next

type InvoiceData = {
  id: string;
  createdAt: string;
  eventDate: string;
  amount: number;
  serviceType: string;
  customer: { name: string; email: string; phone: string; address: string };
  artist: { fullName: string; phone: string };
  promoCode?: { code: string; discountValue: number; discountType: string };
  paymentStatus: string;
  baseAmount?: number;
  gstAmount?: number;
};

export default function InvoicePage() {
  const { id } = useParams();
  const { data: session } = useSession();
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      // Reusing the general bookings API or a specific one?
      // We can use the generic booking fetch if it returns enough info, or create a specific one.
      // For now, let's assume we can fetch booking by ID.
      // Since currently GET /api/bookings returns a list, I might need to filter or create a detail endpoint.
      // Actually, standard practice: GET /api/bookings/[id]

      const res = await fetch(`/api/bookings/${id}`);
      if (res.ok) {
        setInvoice(await res.json());
      } else {
        console.error("Failed to load invoice");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <div className="p-10 text-center">Generating Invoice...</div>;
  if (!invoice)
    return (
      <div className="p-10 text-center text-red-500">Invoice not found</div>
    );

  // Ensure numeric values (Prisma Decimals usually come as strings over JSON)
  const amount = Number(invoice.amount);
  const baseAmount = invoice.baseAmount ? Number(invoice.baseAmount) : amount * 0.9523;
  const gstAmount = invoice.gstAmount ? Number(invoice.gstAmount) : amount * 0.0476;
  const discountValue = invoice.promoCode ? Number(invoice.promoCode.discountValue) : 0;

  const subtotal = invoice.promoCode
    ? invoice.promoCode.discountType === "PERCENTAGE"
      ? amount / (1 - discountValue / 100)
      : amount + discountValue
    : amount;

  const discount = invoice.promoCode
    ? invoice.promoCode.discountType === "PERCENTAGE"
      ? subtotal * (discountValue / 100)
      : discountValue
    : 0;

  // Hydration-safe date formatting
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.invoiceBox}>
        <div className={styles.header}>
          <div className={styles.brand}>
            <h1 className={styles.logoText}>Makeup Xperts</h1>
            <p>Invoice #{invoice.id.slice(-8).toUpperCase()}</p>
          </div>
          <div className={styles.meta}>
            <p>
              <strong>Date:</strong>{" "}
              {formatDate(invoice.createdAt)}
            </p>
            <p>
              <strong>Due Date:</strong>{" "}
              {formatDate(invoice.eventDate)}
            </p>
            <div
              className={`${styles.badge} ${invoice.paymentStatus === "PAID" ? styles.paid : styles.unpaid}`}
            >
              {invoice.paymentStatus}
            </div>
          </div>
        </div>

        <div className={styles.billTo}>
          <div className={styles.col}>
            <h3>Billed To:</h3>
            <p>{invoice.customer.name}</p>
            <p>{invoice.customer.email}</p>
            <p>{invoice.customer.phone || "N/A"}</p>
          </div>
          <div className={styles.col}>
            <h3>Service Provider:</h3>
            <p>{invoice.artist.fullName}</p>
            <p>Verified Artist @ Makeup Xperts</p>
          </div>
        </div>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>Description</th>
              <th style={{ textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>{invoice.serviceType}</strong>
                <br />
                <span style={{ fontSize: "0.8rem", color: "#666" }}>
                  Session scheduled for{" "}
                  {formatDate(invoice.eventDate)}
                </span>
              </td>
              <td style={{ textAlign: "right" }}>₹{subtotal.toFixed(2)}</td>
            </tr>
            {invoice.promoCode && (
              <tr>
                <td style={{ color: "#22c55e" }}>
                  Generic Promo ({invoice.promoCode.code})
                </td>
                <td style={{ textAlign: "right", color: "#22c55e" }}>
                  -₹{discount.toFixed(2)}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className={styles.totalSection}>
          {/* Amounts */}
          <div className={styles.amounts}>
            <div className={styles.row}>
              <span>Base Amount</span>
              <span>
                ₹{baseAmount.toFixed(2)}
              </span>
            </div>
            <div className={styles.row}>
              <span>GST (5%)</span>
              <span>
                ₹{gstAmount.toFixed(2)}
              </span>
            </div>

            {invoice.promoCode && (
              <div className={`${styles.row} ${styles.discount}`}>
                <span>Discount ({invoice.promoCode.code})</span>
                <span>
                  -₹{discount.toFixed(2)}
                </span>
              </div>
            )}

            <div className={`${styles.row} ${styles.total}`}>
              <span>Total</span>
              <span>₹{amount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <p>Thank you for choosing Makeup Xperts!</p>
          <button onClick={() => window.print()} className={styles.printBtn}>
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
