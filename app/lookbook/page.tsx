import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { MoveRight } from "lucide-react"
import Image from "next/image"

const page = () => {
  return (
    <div className="relative px-3 md:px-5 xl:px-20 py-5 flex flex-col md:flex-row max-h-min ">
     <section className="flex flex-col md:h-full">
       <div className="uppercase text-5xl font-medium font-lora text-[#842C3A]">Lookbook</div>
        <Image src="/images/lookbook/handtext.webp" alt="hand written text" width={4096} height={3507} className="h-full w-40 mx-auto md:mx-0 object-contain" />
        <Image src="/images/lookbook/pinkheart.webp" alt="heart" width={4096} height={4096} className="size-12 object-contain ml-10 self-center md:self-start mt-5 " />
        <div className="mt-10 md:mt-44">
          <h3 className="text-green-800 uppercase font-roboto-mono text-base">chapter 01</h3>
          <h4 className="text-green-800 uppercase font-roboto-mono texl-lg font-semibold leading-4 tracking-tight">summar diary</h4>
        </div>
     </section>
     <section className="relative  flex-1 min-h-80 md:min-h-96 lg:min-h-128">
      <Image src="/images/lookbook/photocollege.webp" alt="heart" width={4096} height={3397} className="absolute  top-0 xl:left-20 w-auto h-72 md:h-120  object-contain " />
      {/* <Button className="z-50 absolute bottom-0 font-roboto-mono right-0 lg:right-0 xl:right-0 hover:bg-transparent font-normal text-base " variant="ghost">view all lookbook <MoveRight size={48}/></Button> */}
      <Dialog>
        <DialogTrigger>
           <Button className="z-50 absolute bottom-0 font-roboto-mono right-0 lg:right-0 xl:right-0 hover:bg-transparent font-normal text-base " variant="ghost">view all lookbook <MoveRight size={48}/></Button>
           </DialogTrigger>
           <DialogContent className="bg-amber-50 text-base">
            <h1 className="text-center font-semibold text-3xl">Coming Soon!</h1>
            <div className="text-center">
              <p>We&apos;re putting the finishing touches on this little corner of our paradise.</p>
            <p>Something lovely is on its way.</p>
            </div>
           </DialogContent>
      </Dialog>
     </section>
    </div>
  )
}

export default page