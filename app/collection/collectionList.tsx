"use client"

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

interface IProps {
  collection: string[];
}

const CollectionList = ({ collection }: IProps) => {
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  const pathname = usePathname();

  const items = [
    { label: "All", value: "" },
    ...(collection ?? []).map((item) => ({
      label: item,
      value: item,
    })),
  ];

  return (
    <div className='flex sm:items-center flex-col gap-2 md:gap-0 sm:flex-row'>
      <h5 className='text-[#0A7931] text-sm font-semibold pr-2'>Categories:</h5>
      <div className='flex items-center gap-1'>
        {items.map((item) => {
          const isAll = !item.value;
          const isActive = isAll
            ? !type
            : type?.toLowerCase() === item.value.toLowerCase();
          const href = isAll
            ? pathname
            : `${pathname}?${new URLSearchParams({ type: item.value }).toString()}`;

          return (
            <Link key={item.value || "all"} href={href}>
              <Button
                size="xs"
                className={cn(
                  "rounded-full capitalize font-medium text-xs md:text-sm px-5 tracking-tight py-4 hover:bg-green-700 hover:text-white",
                  isActive
                    ? "bg-green-800 text-green-100"
                    : "bg-green-100 text-green-800"
                )}
              >
                {item.label}
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CollectionList