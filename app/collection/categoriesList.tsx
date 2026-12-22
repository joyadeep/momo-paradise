"use client"
import { Button } from '@/components/ui/button'
import { CategorySummary } from '@/lib/graphql/types/collectionTypes'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'

const CategoriesList = ({ collection }: { collection: CategorySummary[] }) => {
  const params = useParams<{ handle?: string }>();
  const searchParams = useSearchParams();
  const type = searchParams.get("type");

  const slug = params.handle;
  const itemFormat = (collection ?? []).map((item) => ({
    label: item.title,
    value: item.handle,
  }));
  const items = [{ label: "All", value: "" }, ...itemFormat];

  return (
    <div className='flex items-center'>
      <h5 className='text-[#0A7931] text-sm font-semibold pr-2'>Categories:</h5>
      <div className='flex items-center gap-1'>
        {items.map((item) => {
          const isAll = !item.value || item.value === "all";
          const isActive = isAll ? !slug || slug === "all" : slug === item.value;
          const basePath = isAll ? "/collection" : `/collection/${item.value}`;
          const query = type ? `?${new URLSearchParams({ type }).toString()}` : "";
          const href = `${basePath}${query}`;

          return (
            <Link key={item.value || "all"} href={href}>
              <Button
                size="xs"
                className={cn(
                  "rounded-full capitalize font-medium text-xs px-5 py-3 hover:bg-green-700 hover:text-white",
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

export default CategoriesList