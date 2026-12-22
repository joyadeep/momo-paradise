"use client"

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const ALL_COLLECTIONS = "all";

interface IProps {
  collection: string[];
}

const CollectionList = ({ collection }: IProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  const pathname = usePathname();

  const items = [
    { label: "All Collections", value: ALL_COLLECTIONS },
    ...collection.map((item) => ({
      label: item,
      value: item,
    })),
  ];

  const matchedType = type
    ? collection.find((item) => item.toLowerCase() === type.toLowerCase())
    : undefined;
  const selectedValue = matchedType ?? ALL_COLLECTIONS;

  const handleValueChange = (value: string) => {
    if (!value || value === ALL_COLLECTIONS) {
      router.push(pathname);
      return;
    }
    const nextParams = new URLSearchParams({ type: value });
    router.push(`${pathname}?${nextParams.toString()}`);
  };

  return (
    <div className="flex items-center">
      <Label className="capitalize text-[#0A7931] text-sm font-semibold pr-2">Collection:</Label>
      <Select value={selectedValue} onValueChange={handleValueChange}>
        <SelectTrigger className='w-32 capitalize'>
          <SelectValue placeholder="All Collections" className='no-underline' />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className='capitalize'>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CollectionList