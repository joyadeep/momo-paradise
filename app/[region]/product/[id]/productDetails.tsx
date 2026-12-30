"use client"
import Image from 'next/image'
import Sizes from './sizes'
import Questions from './questions'
import { ProductDetail } from '@/lib/graphql/types/productDetailType'
import { AddToCartButton } from './addToCartButton'
import { useMemo, useState } from 'react'
import DOMPurify from "isomorphic-dompurify";

type Props = {
  data: ProductDetail | null
}

const PRODUCT_HIGHLIGHTS = [
  {
    src: "/images/about_fabric/symmetrical_brown_botanical_emblem.webp",
    alt: "Fabric composition icon",
    text: "Made from 35% Bamboo, 35% Polyester, 30% Cotton",
  },
  {
    src: "/images/about_fabric/dress_form_icon.webp",
    alt: "Dress form size icon",
    text: "Model is 5'7“ and wears size S",
  },
];

const ProductDetails = ({ data }: Props) => {
  const [selectedVariant, setSelectedVariant] = useState(
    () =>
      data?.variants.find((variant) => variant.availableForSale) ??
      data?.variants[0] ??
      null
  );

  const hasSizeOption = useMemo(
    () =>
      data?.variants?.some((variant) =>
        variant.selectedOptions.some(
          (option) =>
            option.name.toLowerCase() === "size" &&
            option.value.toLowerCase() !== "default title"
        )
      ) ?? false,
    [data?.variants]
  );

  const sanitizedDescription = useMemo(
    () => DOMPurify.sanitize(data?.descriptionHtml ?? ""),
    [data?.descriptionHtml]
  );

  if (!data) return null;

  return (
    <section className='w-full font-lora text-[#353230]'>
      <h1 className='uppercase text-lg lg:text-3xl'>{data.title}</h1>
      {selectedVariant?.price && (
        <h4 className='mt-3'>{`${selectedVariant.price.currencyCode} ${selectedVariant.price.amount}`}</h4>
      )}
      <div className='flex gap-3 items-center'>
        <Image src="/images/logo.webp" alt="logo" width={48} height={48} className='size-10 rounded-full overflow-hidden object-contain' />
        <p className='uppercase font-medium'>sunday stripe</p>
      </div>
      {hasSizeOption && (
        <Sizes
          sizes={data.variants}
          selectedVariant={selectedVariant}
          onChange={setSelectedVariant}
        />
      )}
      <div className='flex flex-col items-center justify-center'>
        <AddToCartButton
          variantId={selectedVariant?.id ?? ""}
          product={data}
          size={selectedVariant?.title ?? ""}
          availableForSale={selectedVariant?.availableForSale ?? false}
        />
        <p className='uppercase text-xs px-5 text-center w-fit pt-3 pb-6 font-roboto-mono'>
          pay in 4 x $49.75 usd <br /> with klarna or afterpay
        </p>
      </div>
      <div
        className='text-justify text-sm font-lora'
        dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
      />
      <div className='flex items-center text-rose-300 gap-1'>
        <hr className='flex-1 border border-rose-300 border-dashed' />
        <p className='text-lg'>♡</p>
        <hr className='flex-1 border border-rose-300 border-dashed' />
      </div>
      {PRODUCT_HIGHLIGHTS.map((item) => (
        <div key={item.text} className='flex gap-5 mb-2 text-sm items-center'>
          <Image src={item.src} alt={item.alt} width={364} height={602} className="w-5 h-10 object-contain" />
          <p>{item.text}</p>
        </div>
      ))}
      <Questions />
    </section>
  );
};

export default ProductDetails