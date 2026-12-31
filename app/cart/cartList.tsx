'use client'
import Image from 'next/image'
import React, { useEffect, useRef, useState, useTransition } from 'react'
import Counter from './counter'
import { Cart, CartLine } from '@/lib/graphql/cart/types'
import { removeItem, updateQuantity, updateVariant } from '@/lib/graphql/cart/actions'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SizeSelect } from './sizeSelect'
// import { formatMoney } from '@/lib/formatMoney'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

const QUANTITY_DEBOUNCE_MS = 350;

function applyOptimisticQuantities(
    cart: Cart,
    overrides: Map<string, number>
): Cart {
    if (overrides.size === 0) return cart;

    let totalQuantityDelta = 0;
    let amountDelta = 0;

    const lines = cart.lines.map((line) => {
        const nextQty = overrides.get(line.id);
        if (nextQty === undefined || nextQty === line.quantity) return line;

        const qtyDelta = nextQty - line.quantity;
        const unitPrice = Number(line.merchandise.price.amount) || 0;
        totalQuantityDelta += qtyDelta;
        amountDelta += qtyDelta * unitPrice;

        return {
            ...line,
            quantity: nextQty,
            cost: {
                ...line.cost,
                totalAmount: {
                    ...line.cost.totalAmount,
                    amount: (unitPrice * nextQty).toFixed(2),
                },
            },
        };
    });

    if (totalQuantityDelta === 0) return cart;

    const nextSubtotal = Math.max(0, (Number(cart.cost.subtotalAmount.amount) || 0) + amountDelta);
    const nextTotal = Math.max(0, (Number(cart.cost.totalAmount.amount) || 0) + amountDelta);

    return {
        ...cart,
        totalQuantity: Math.max(0, cart.totalQuantity + totalQuantityDelta),
        cost: {
            ...cart.cost,
            subtotalAmount: {
                ...cart.cost.subtotalAmount,
                amount: nextSubtotal.toFixed(2),
            },
            totalAmount: {
                ...cart.cost.totalAmount,
                amount: nextTotal.toFixed(2),
            },
        },
        lines,
    };
}

interface Props {
    products: Cart | null;
    setCart: React.Dispatch<React.SetStateAction<Cart | null>>;
    setIsSyncing?: React.Dispatch<React.SetStateAction<boolean>>;
}
const CartList = ({products,setCart,setIsSyncing}:Props) => {
    const [isPending, startTransition] = useTransition();
    const [lineToRemove, setLineToRemove] = useState<CartLine | null>(null);
    const router = useRouter();
    const pendingTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
    const pendingQuantitiesRef = useRef<Map<string, number>>(new Map());
    const inFlightCountRef = useRef(0);
    const confirmedCartRef = useRef<Cart | null>(products);

    useEffect(() => {
        if (pendingTimersRef.current.size === 0 && inFlightCountRef.current === 0) {
            confirmedCartRef.current = products;
        }
    }, [products]);

    useEffect(() => {
        const timers = pendingTimersRef.current;
        return () => {
            timers.forEach((timer) => clearTimeout(timer));
            timers.clear();
        };
    }, []);

  const syncFinished = () => {
    if (pendingTimersRef.current.size === 0 && inFlightCountRef.current === 0) {
      setIsSyncing?.(false);
    }
  };

  const handleQuantityChange = (lineId: string, newQuantity: number) => {
    const clampedQty = Math.max(1, newQuantity);
    pendingQuantitiesRef.current.set(lineId, clampedQty);

    setCart((prev) =>
      prev ? applyOptimisticQuantities(prev, new Map([[lineId, clampedQty]])) : prev
    );

    const existingTimer = pendingTimersRef.current.get(lineId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    setIsSyncing?.(true);

    const timer = setTimeout(async () => {
      pendingTimersRef.current.delete(lineId);
      inFlightCountRef.current += 1;

      try {
        const updatedCart = await updateQuantity(lineId, clampedQty);
        if (pendingQuantitiesRef.current.get(lineId) === clampedQty) {
          pendingQuantitiesRef.current.delete(lineId);
        }
        confirmedCartRef.current = updatedCart;
        setCart(
          updatedCart
            ? applyOptimisticQuantities(updatedCart, pendingQuantitiesRef.current)
            : updatedCart
        );
      } catch {
        if (pendingQuantitiesRef.current.get(lineId) === clampedQty) {
          pendingQuantitiesRef.current.delete(lineId);
        }
        setCart(
          confirmedCartRef.current
            ? applyOptimisticQuantities(confirmedCartRef.current, pendingQuantitiesRef.current)
            : confirmedCartRef.current
        );
        toast.error("Failed to update quantity. Please try again.");
      } finally {
        inFlightCountRef.current -= 1;
        syncFinished();
      }
    }, QUANTITY_DEBOUNCE_MS);

    pendingTimersRef.current.set(lineId, timer);
  };
    const handleSizeChange = (lineId: string, newMerchandiseId: string) => {
    startTransition(async () => {
      const updatedCart = await updateVariant(lineId, newMerchandiseId);
      setCart(updatedCart);
    });
  };

  const handleRemove = (lineId: string) => {
    const existingTimer = pendingTimersRef.current.get(lineId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      pendingTimersRef.current.delete(lineId);
    }
    pendingQuantitiesRef.current.delete(lineId);

    startTransition(async () => {
      const updatedCart = await removeItem(lineId);
      confirmedCartRef.current = updatedCart;
      setCart(
        updatedCart
          ? applyOptimisticQuantities(updatedCart, pendingQuantitiesRef.current)
          : updatedCart
      );
      setLineToRemove(null);
      syncFinished();
    });
  };
  const hasSizeOption = (line: CartLine) =>
    line.merchandise.product.variants.edges.some((e) =>
      e.node.selectedOptions.some((opt) => opt.name === 'Size')
    );
  const handleRoute = (handle:string) =>{
    router.push(`/product/${handle}`);
  }
  return (
    <div className=' w-full'>
        <p className='text-3xl uppercase font-lora font-medium text-[#79323A]'>your cart ({products?.totalQuantity})</p>
        <p className='font-dancing-script text-pink-600 text-2xl pb-2'>thank you for being here</p>
        {/* mobile */}
        <section className='flex flex-col gap-3  lg:hidden'>
            {
                products?.lines?.map((product)=>(
                    <Card key={product.id} className='p-0 w-full rounded-xl' onClick={()=>handleRoute(product.merchandise.product.handle)}>
                        <CardContent className='p-2 flex gap-2'>
                             <Image src={product.merchandise.image?.url ?? ""} alt={product.merchandise.image?.altText ?? product.merchandise.image?.url ?? ""} width={100} height={100} className='w-28 h-28 shrink-0 object-contain rounded-md' />
                             <div className='flex flex-col gap-2'>
                                <p className='text-sm line-clamp-2 text-ellipsis'>{product.merchandise.product.title}</p>
                                {hasSizeOption(product) && (
                                    <div className='flex justify-between items-center'>
                                        <div className='font-bold' ><div onClick={(e)=>{e.stopPropagation()}}>
                                            <SizeSelect line={product} disabled={isPending} onSizeChange={(newId)=> handleSizeChange(product.id,newId) } /></div></div>
                                    </div>
                                )}
                               <div className='flex justify-between'>
                                <p className='font-bold mt-1'>{product.merchandise.price.currencyCode} {(Number(product.merchandise.price.amount) * product.quantity).toFixed(2)}</p>
                                 <Counter
                                    quantity={product.quantity}
                                    disabled={isPending}
                                    onChange={(newQty) => handleQuantityChange(product.id, newQty)}
                                    onRemove={() => setLineToRemove(product)}
                                />
                               </div>
                             </div>
                        </CardContent>
                    </Card>
                ))
            }
        </section>
        {/* desktop */}
        <section className='hidden lg:block'>
            <table className="w-full table-fixed border-collapse ">
                <colgroup>
                    <col className='w-[48%]'/>
                    <col className='w-[15%]'/>
                    <col className='w-[22%]'/>
                    <col className='w-[15%]'/>
                </colgroup>
                <thead className='h-10 font-ibm-plex-mono '>
                    <tr className=' uppercase border border-transparent border-b-gray-600 mb-2 text-sm w-full'>
                        <td>product</td>
                        <td>price</td>
                        <td>qty</td>
                        <td>total</td>
                    </tr>
                </thead>
                <tbody className='font-lora text-sm'>
                    {
                        products?.lines?.map((product)=>(
                            <tr key={product.id} onClick={()=>handleRoute(product.merchandise.product.handle)} className='cursor-pointer'>
                        <td className='flex items-center py-3 gap-3'>
                            <Image src={product.merchandise.image?.url ?? ""} alt={product.merchandise.image?.altText ?? product.merchandise.image?.url ?? ""} width={100} height={100} className='w-28 h-28 shrink-0 object-contain' />
                            <div>
                                <p>{product.merchandise.product.title}</p>
                                {hasSizeOption(product) && (
                                    <div className='mt-3 flex items-center gap-2'>Size : <div onClick={(e)=>{e.stopPropagation()}}>
                                        <SizeSelect line={product} disabled={isPending} onSizeChange={(newId)=> handleSizeChange(product.id,newId) } /></div></div>
                                )}
                                
                               
                            </div>
                        </td>
                        {/* <td>{formatMoney(product.merchandise.price.amount,product.merchandise.price.currencyCode )}</td> */}
                        <td className="font-roboto-mono">{product.merchandise.price.currencyCode} {product.merchandise.price.amount}</td>
                        <td><Counter
                quantity={product.quantity}
                disabled={isPending}
                onChange={(newQty) => handleQuantityChange(product.id, newQty)}
                onRemove={() => setLineToRemove(product)}
              /></td>
                        <td className="font-roboto-mono">{product.merchandise.price.currencyCode} {(Number(product.merchandise.price.amount) * product.quantity).toFixed(2)}</td>
                    </tr>
                        ))
                    }
                </tbody>
            </table>
        </section>

        <Dialog
          open={Boolean(lineToRemove)}
          onOpenChange={(open) => {
            if (!open && !isPending) {
              setLineToRemove(null);
            }
          }}
        >
          <DialogContent
            showCloseButton={!isPending}
            className="bg-[#fffaf6] border border-pink-200 sm:max-w-md"
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-ibm-plex-mono text-base tracking-wider text-[#79323A]">
                remove item
                <span className="text-pink-300 text-xl leading-none">✿</span>
              </DialogTitle>
              <hr className="my-1 border-0 border-t-2 border-dotted border-pink-200" />
              <DialogDescription className="font-lora text-sm text-gray-700 pt-1">
                Are you sure you want to remove{" "}
                <span className="font-semibold text-[#79323A]">
                  {lineToRemove?.merchandise.product.title}
                </span>{" "}
                from your cart?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-3 pt-2 font-ibm-plex-mono">
              <Button
                type="button"
                disabled={isPending}
                onClick={() => setLineToRemove(null)}
                className="bg-red-200 text-red-950 hover:bg-red-200/90 font-normal text-xs uppercase tracking-wider"
              >
                keep item
              </Button>
              <Button
                type="button"
                disabled={isPending}
                onClick={() => lineToRemove && handleRemove(lineToRemove.id)}
                className="bg-red-950 text-white hover:bg-red-950/90 font-normal text-xs uppercase tracking-wider"
              >
                {isPending ? "removing..." : "remove"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
    </div>
  )
}

export default CartList