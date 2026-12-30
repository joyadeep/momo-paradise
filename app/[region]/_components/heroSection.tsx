import { Button } from "@/components/ui/button"
import { MoveRight } from "lucide-react"
import Image from "next/image"
import { RegionLink } from "@/components/regionLink"

const HeroSection = () => {
  return (
    <section className=" relative flex flex-col gap-0 md:flex-row justify-between items-start md:h-152 overflow-hidden w-full bg-orange-50">
        <Image src="/images/home/soft-moments-torn-edge-transparent.webp" loading="eager" alt="model" width={1254} height={1254} className="w-full h-fit md:h-full md:max-w-1/2 md:w-auto  lg:max-w-2/5  lg:h-full lg:w-auto object-contain md:object-cover object-right lg:object-cover" />
        <div className="w-3/5 self-start  md:w-full lg:w-fit pl-5 md:pl-0">
            <div className="flex items-center gap-2">
              <p className="text-green-800 uppercase pt-3 font-roboto-mono">chapter 01</p>
            <Image src="/images/home/star_icon_transparent.webp" loading="eager" alt="ribbon" width={50} height={50} className="mt-2 size-5 object-contain " />
            </div>
            <p className="font-cormorant-garamond text-7xl lg:text-[120px] text-[#E3677D] tracking-tighter lg:leading-36 ">Momo</p>
            <p className="text-7xl lg:text-[120px] leading-12 text-green-900 font-cormorant-garamond tracking-tighter">Paradise</p>
            <Image src="/images/home/4_2.webp" alt="ribbon" width={500} height={50} className=" w-full mt-10 md:w-full lg:w-full h-auto  object-contain " />
            <p className="text-sm md:text-base text-green-800 font-lora md:text-justify [word-spacing:5px] tracking-wider w-44 sm:w-full md:w-full">Romantic silhouettes designed for <br/> slow days, soft light, and <br/> dreamy summer moments.</p>
            <RegionLink href="/collection">
            <Button variant="link" className="p-0 text-green-800 mt-3 lg:mt-7 text-base font-roboto-mono font-normal">view collection <MoveRight/> </Button>
            </RegionLink>
        </div>
        <Image src="/images/home/polaroid-collage-enhanced.webp" loading="eager" alt="model" width={876} height={1796} className="w-auto hidden lg:block  md:w-full lg:w-3/12 h-full object-contain " />
        <Image src="/images/home/group.webp" loading="eager" alt="model" width={1189} height={1131} className="block lg:hidden w-48 sm:w-72 md:w-64 h-auto absolute right-0 bottom-0 md:bottom-5" />
    </section>
  )
}

export default HeroSection