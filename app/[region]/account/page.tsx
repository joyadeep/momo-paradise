import { RegionLink } from "@/components/regionLink";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/formatMoney";
import { getCustomerDetails, getCustomerOrders } from "@/lib/shopify/customer";

export default async function AccountPage() {
  const [customer, { orders }] = await Promise.all([
    getCustomerDetails(),
    getCustomerOrders(),
  ]);

  const latestOrder = orders[0] ?? null;

  return (
    <div className="grid gap-6 font-ibm-plex-mono md:grid-cols-2">
      <Card className="border border-pink-200/70 bg-[#fffaf6] shadow-none ring-0">
        <CardHeader className="pb-0">
          <CardTitle className="flex items-center justify-between font-ibm-plex-mono text-sm font-semibold tracking-wider text-[#7b2d2d]">
            <span className="flex items-center gap-2">
              PROFILE
              <span className="text-xl text-pink-300" aria-hidden="true">
                ✿
              </span>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm tracking-wide">
          <hr className="border-0 border-t-2 border-dotted border-pink-200" />
          <div className="flex justify-between gap-4">
            <span className="text-xs uppercase text-stone-500">Name</span>
            <span className="text-right font-medium text-stone-800">
              {customer?.name ?? "—"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-xs uppercase text-stone-500">Email</span>
            <span className="break-all text-right font-medium text-stone-800">
              {customer?.email ?? "—"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-xs uppercase text-stone-500">Phone</span>
            <span className="text-right font-medium text-stone-800">
              {customer?.phoneNumber ?? "Not set"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-xs uppercase text-stone-500">
              Saved Addresses
            </span>
            <span className="text-right font-medium text-stone-800">
              {customer?.addresses.length ?? 0}
            </span>
          </div>
        </CardContent>
        <CardFooter className="pt-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-[#842C3A]/40 text-[#842C3A] hover:bg-[#842C3A] hover:text-[#fffaf6]"
          >
            <RegionLink href="/account/profile">Manage Profile</RegionLink>
          </Button>
        </CardFooter>
      </Card>

      <Card className="border border-pink-200/70 bg-[#fffaf6] shadow-none ring-0">
        <CardHeader className="pb-0">
          <CardTitle className="flex items-center justify-between font-ibm-plex-mono text-sm font-semibold tracking-wider text-[#7b2d2d]">
            <span className="flex items-center gap-2">
              ORDERS
              <span className="text-xl text-pink-300" aria-hidden="true">
                ✿
              </span>
            </span>
            <span className="text-xs font-normal text-stone-500">
              {orders.length} TOTAL
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm tracking-wide">
          <hr className="border-0 border-t-2 border-dotted border-pink-200" />
          {latestOrder ? (
            <>
              <div className="flex justify-between gap-4">
                <span className="text-xs uppercase text-stone-500">
                  Latest Order
                </span>
                <span className="font-medium text-stone-800">
                  {latestOrder.name}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-xs uppercase text-stone-500">Status</span>
                <span className="font-medium text-stone-800">
                  {latestOrder.fulfillmentStatus.replace(/_/g, " ")}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-xs uppercase text-stone-500">Total</span>
                <span className="font-medium text-stone-800">
                  {formatMoney(
                    latestOrder.totalPrice.amount,
                    latestOrder.totalPrice.currencyCode
                  )}
                </span>
              </div>
            </>
          ) : (
            <p className="py-4 font-lora text-sm text-stone-600">
              You have not placed any orders yet.
            </p>
          )}
        </CardContent>
        <CardFooter className="pt-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-[#842C3A]/40 text-[#842C3A] hover:bg-[#842C3A] hover:text-[#fffaf6]"
          >
            <RegionLink href="/account/orders">View All Orders</RegionLink>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
