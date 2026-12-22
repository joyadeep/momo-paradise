"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {usePathname, useRouter, useSearchParams} from "next/navigation";


interface IProps {
    collection : string[];
}
const CollectionList = ({collection}: IProps) => {

    const router = useRouter();
    const searchParams = useSearchParams();
    const type = searchParams.get("type");
    const pathname = usePathname();
    const items = [
  { label: "All Collections", value: "" },
  ...collection.map((collection) => ({
    label: collection,
    value: collection,
  })),
];
console.log("Type = ", type, "Pathname = ", pathname)

  return (
    <div>
        <Select defaultValue='' onValueChange={(value)=>{
          const href = value ? `${pathname}? type = {value}` : pathname
        // router.push(`/collection${value === "all" ? "" : value }`) 
        router.push(href) 
      }}
      >
        <SelectTrigger className='w-32 capitalize'>
          <SelectValue className='no-underline'/>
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
  )
}

export default CollectionList