import { RegionLink } from "@/components/regionLink";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCustomerOrders } from "@/lib/shopify/customer";
import { OrdersList } from "./ordersList";

export default async function AccountOrdersPage() {
  const { orders, error } = await getCustomerOrders();

  return (
    <Card className="border border-pink-200/70 bg-[#fffaf6] font-ibm-plex-mono shadow-none ring-0">
      <CardHeader className="pb-0">
        <CardTitle className="flex items-center gap-2 font-ibm-plex-mono text-sm font-semibold tracking-wider text-[#7b2d2d]">
          ORDER HISTORY
          <span className="text-xl text-pink-300" aria-hidden="true">
            ✿
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <hr className="border-0 border-t-2 border-dotted border-pink-200" />
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <div className="relative size-28 rounded-full bg-orange-50">
              <ShoppingBag
                size={44}
                strokeWidth={1.5}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#842C3A]"
              />
            </div>
            <div className="space-y-1">
              <p className="font-lora text-xl font-medium text-[#842C3A]">
                No orders yet
              </p>
              <p className="font-lora text-sm text-stone-600">
                You haven&apos;t placed any orders yet. Find your perfect fit!
              </p>
            </div>
            <Button
              asChild
              className="bg-[#842C3A] text-[#fffaf6] hover:bg-[#7b2d2d]"
            >
              <RegionLink href="/collection">Start Shopping</RegionLink>
            </Button>
          </div>
        ) : (
          <OrdersList orders={orders} />
        )}
      </CardContent>
    </Card>
  );
}
