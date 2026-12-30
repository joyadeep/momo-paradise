"use client"

import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CategorySummary } from '@/lib/graphql/types/collectionTypes'
import { parseRegion, regionToSlug } from '@/lib/regionConfig'
import { useParams, useRouter, useSearchParams } from 'next/navigation'

const ALL_CATEGORIES = "all";

const CategoriesList = ({ collection }: { collection: CategorySummary[] }) => {
  const params = useParams<{ region?: string; handle?: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  const regionSlug = regionToSlug(parseRegion(params.region));

  const slug = params.handle;
  const items = [
    { label: "All Collections", value: ALL_CATEGORIES },
    ...(collection ?? []).map((item) => ({
      label: item.title,
      value: item.handle,
    })),
  ];

  const matchedCategory = slug
    ? (collection ?? []).find((item) => item.handle.toLowerCase() === slug.toLowerCase())?.handle
    : undefined;
  const selectedValue = matchedCategory ?? ALL_CATEGORIES;

  const handleValueChange = (value: string) => {
    const basePath = !value || value === ALL_CATEGORIES ? `/${regionSlug}/collection` : `/${regionSlug}/collection/${value}`;
    const query = type ? `?${new URLSearchParams({ type }).toString()}` : "";
    router.push(`${basePath}${query}`);
  };

  return (
    <div className='flex items-center justify-between md:justify-start'>
      <Label className='capitalize text-[#0A7931] text-sm font-semibold pr-2'>Collection:</Label>
      <Select value={selectedValue} onValueChange={handleValueChange}>
        <SelectTrigger className='w-40 md:min-w-42 md:w-full capitalize border border-stone-300 ring-1 ring-stone-300 rounded-xl px-3'>
          <SelectValue placeholder="All Categories" className='no-underline' />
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

export default CategoriesList