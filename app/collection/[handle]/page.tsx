import { Card, CardContent } from '@/components/ui/card'
import { getProductsByCollection } from '@/lib/graphql/queries/productByCollectionQuery'
import { ShoppingBag } from 'lucide-react';
import Image from 'next/image'
import Link from 'next/link'

type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ type?: string | string[] }>;
};

const page = async ({ params, searchParams }: Props) => {
  const { handle } = await params;
  const { type } = await searchParams;
  const selectedType = Array.isArray(type) ? type[0] : type;
  const products = await getProductsByCollection(handle, selectedType);

  if (!products?.length) {
    return (
      <div className="text-green-800 flex flex-col items-center justify-center gap-2">
        <ShoppingBag size={48} className='text-center' strokeWidth={1.5}/>
        <p>
          No products found{selectedType ? ` for "${selectedType}"` : ""}.
        </p>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5'>
        {
            products?.map((product)=>(
                <Link href={`/product/${product?.handle}`} key={product?.id}>
              <Card className=' bg-transparent border-0 shadow-none ring-0 p-0'>
                  <CardContent className=' p-0 m-0 '>
                      <div className="relative aspect-3/4 w-full overflow-hidden">
                        <Image
                          src={product.images[0].url}
                          alt={product.images[0].altText ?? product.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <h3 className='text-green-800 mt-4 mb-1'>{product?.title}</h3>
                      <h5 className='text-green-800 '>{`${product?.price?.currencyCode} ${product?.price?.amount}`}</h5>
                  </CardContent>
              </Card>
            </Link>
            ))
        }
    </div>
  )
}

export default page