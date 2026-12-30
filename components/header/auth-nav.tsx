"use client";

import { useState } from "react";
import { RegionLink } from "../regionLink";
import { LogOut, Package, UserRound } from "lucide-react";
import type { HeaderCustomer } from "@/lib/shopify/customer";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";

interface AuthNavProps {
  customer: HeaderCustomer | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length > 0) {
    return parts[0][0].toUpperCase();
  }
  return "";
}

export function AuthNav({ customer }: AuthNavProps) {
  const [imgError, setImgError] = useState(false);
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!customer) {
    return (
      <div className="flex items-center gap-3">
        <RegionLink href="/api/auth/login">Account</RegionLink>
      </div>
    );
  }

  const initials = getInitials(customer.name);
  const showImage = Boolean(customer.image && !imgError);

  const handleLogout = () => {
    setIsLoggingOut(true);
    window.location.assign("/api/auth/logout");
  };

  return (
    <div className="flex items-center gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Open account menu"
            className="cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800/40"
          >
            {showImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={customer.image!}
                alt={customer.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="size-8 shrink-0 rounded-full border border-green-800/30 object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-800 text-[10px] font-semibold text-orange-50"
              >
                {initials || <UserRound className="size-3.5" strokeWidth={2} />}
              </span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64 rounded-xl p-4">
          <div className="space-y-0.5">
            <p className="truncate text-sm font-semibold normal-case tracking-tight text-green-950">
              {customer.name}
            </p>
            {customer.email && (
              <p className="truncate text-xs normal-case text-muted-foreground">
                {customer.email}
              </p>
            )}
          </div>

          <Separator className="my-0" />

          <div className="flex gap-1 font-sans">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="w-1/2 justify-start  px-2 h-full text-green-950 hover:bg-orange-50"
              onClick={() => setOpen(false)}
            >
              <RegionLink href="/account/profile" className="flex flex-col ">
                <UserRound className="size-8" strokeWidth={1.5}/>
                Profile
              </RegionLink>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="w-1/2 justify-start px-2 h-full text-green-950 hover:bg-orange-50"
              onClick={() => setOpen(false)}
            >
              <RegionLink href="/account/orders" className="flex flex-col">
                <Package className="size-8"  strokeWidth={1.5}/>
                Orders
              </RegionLink>
            </Button>
          </div>

          <Separator className="my-0" />

          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="w-full justify-center px-2"
          >
            <LogOut className="size-4" />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  );
}
