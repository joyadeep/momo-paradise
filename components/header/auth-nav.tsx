"use client";

import { useState } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import type { HeaderCustomer } from "@/lib/shopify/customer";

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

  if (!customer) {
    return (
      <div className="flex items-center gap-3">
        <Link href="/api/auth/login">Account</Link>
      </div>
    );
  }

  const initials = getInitials(customer.name);
  const showImage = Boolean(customer.image && !imgError);

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/account"
        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        title={customer.name}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={customer.image!}
            alt={customer.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="size-6 rounded-full object-cover border border-green-800/30 shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="size-6 rounded-full bg-green-800 text-orange-50 flex items-center justify-center text-[10px] font-semibold shrink-0"
          >
            {initials || <UserRound className="size-3.5" strokeWidth={2} />}
          </span>
        )}
        <span className="max-w-24 sm:max-w-36 truncate normal-case">
          {customer.name}
        </span>
      </Link>
    </div>
  );
}
