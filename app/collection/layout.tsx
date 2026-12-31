import { getAllCategories, getAllProductTypes } from '@/lib/graphql/queries/collectionQuery';
import { Metadata } from 'next';
import { Suspense } from 'react';
import CategoriesList from './categoriesList';
import CollectionList from './collectionList';


export const metadata : Metadata = {
  title:"Collection",
  alternates:{
    canonical:"/collection"
  }
}

const layout = async({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
     const categories = await getAllCategories();
     const collection = await getAllProductTypes()
  return (
     <div className='px-5 md:px-10 lg:px-52 py-10 flex flex-col gap-7'>
            <Suspense fallback={null}>
        <section className=" w-full lg:w-32 flex flex-col sm:flex-row gap-5">
              <CollectionList collection={collection} />
              <CategoriesList collection={categories}/>
        </section>
            </Suspense>
        <section className='flex-1'>
            {children}
        </section>
    </div>
  )
}

export default layout