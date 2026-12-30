"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/formatMoney";
import type { CustomerOrder } from "@/lib/shopify/customer";

function formatOrderDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatStatus(status: string): string {
  return status.replace(/_/g, " ");
}

export function OrdersList({ orders }: { orders: CustomerOrder[] }) {
  return (
    <Table className="font-ibm-plex-mono">
      <TableHeader>
        <TableRow className="border-pink-200/80 hover:bg-transparent">
          <TableHead className="text-xs uppercase tracking-wider text-stone-500">
            Order
          </TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-stone-500">
            Date
          </TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-stone-500">
            Payment
          </TableHead>
          <TableHead className="text-xs uppercase tracking-wider text-stone-500">
            Fulfillment
          </TableHead>
          <TableHead className="text-right text-xs uppercase tracking-wider text-stone-500">
            Total
          </TableHead>
          <TableHead className="text-right text-xs uppercase tracking-wider text-stone-500">
            Items
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow
            key={order.id}
            className="border-pink-200/60 hover:bg-orange-50/40"
          >
            <TableCell className="font-semibold text-[#7b2d2d]">
              {order.name}
            </TableCell>
            <TableCell className="text-stone-700">
              {formatOrderDate(order.processedAt)}
            </TableCell>
            <TableCell>
              <Badge variant="default" className="text-[#842C3A]">
                {formatStatus(order.financialStatus)}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge variant="secondary">
                {formatStatus(order.fulfillmentStatus)}
              </Badge>
            </TableCell>
            <TableCell className="text-right font-medium text-stone-800">
              {formatMoney(
                order.totalPrice.amount,
                order.totalPrice.currencyCode
              )}
            </TableCell>
            <TableCell className="text-right">
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="link"
                    size="xs"
                    className="px-0 text-[#842C3A]"
                  >
                    View
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#fffaf6] font-ibm-plex-mono sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="font-lora text-xl uppercase tracking-wider text-[#842C3A]">
                      Order {order.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs uppercase tracking-wider text-stone-500">
                      Placed on {formatOrderDate(order.processedAt)}
                    </DialogDescription>
                  </DialogHeader>

                  <hr className="border-0 border-t-2 border-dotted border-pink-200" />

                  <div className="space-y-4 py-1">
                    {order.lineItems.length > 0 ? (
                      order.lineItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-4 text-sm"
                        >
                          <div>
                            <p className="font-medium text-stone-800">
                              {item.title}
                            </p>
                            {item.variantTitle && (
                              <p className="text-xs text-stone-500">
                                {item.variantTitle}
                              </p>
                            )}
                            <p className="text-xs text-stone-500">
                              Qty: {item.quantity}
                            </p>
                          </div>
                          <span className="font-medium text-stone-800">
                            {item.totalPrice
                              ? formatMoney(
                                  item.totalPrice.amount,
                                  item.totalPrice.currencyCode
                                )
                              : "—"}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="font-lora text-sm text-stone-600">
                        No line item details available.
                      </p>
                    )}

                    <hr className="border-0 border-t-2 border-dotted border-pink-200" />

                    <div className="flex items-center justify-between text-sm font-semibold text-[#7b2d2d]">
                      <span>TOTAL</span>
                      <span>
                        {formatMoney(
                          order.totalPrice.amount,
                          order.totalPrice.currencyCode
                        )}
                      </span>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
