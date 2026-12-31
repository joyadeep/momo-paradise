import Image from "next/image"

const page = () => {
  return (
    <div className="px-3 md:px-5 xl:px-20 py-5 font-lora flex gap-7 lg:gap-32">
     <section>
        <div className="flex items-center gap-5">
          <div className="uppercase text-3xl xl:text-4xl font-medium font-lora text-[#842C3A]">contact us</div>
        <Image src="/images/home/9_1.webp" alt="flower" width={50} height={50} className="size-10 object-contain " />
        </div>
        <p className="mt-10 text-base">We&apos;d love to hear from you! <br /> For any questions, collaborations, or just to say hi.</p>  
        <div className="font-ibm-plex-mono flex flex-col gap-3 pt-10">
        <div className="flex items-center gap-5">
          <Image src="/images/contact/Email.webp" alt="email icon" width={393} height={301} className='size-10 object-contain'/>
          <h5>HELLO@MOMOPARADISE.COM</h5>
        </div>
        <div className="flex items-center gap-5">
          <Image src="/images/contact/Instagram.webp" alt="instagram icon" width={336} height={353} className='size-10 object-contain'/>
          <h5>@MOMOPARADISE.OFFICIAL</h5>
        </div>
        <div className="flex items-center gap-5">
          <Image src="/images/contact/Phone.webp" alt="phone icon" width={389} height={379} className='size-10 object-contain'/>
          <h5>+977 98XXXXXXX</h5>
        </div>
        <div className="flex items-center gap-5">
          <Image src="/images/contact/Location.webp" alt="email icon" width={307} height={379} className='size-10 object-contain'/>
          <h5>KATHMANDU, NEPAL</h5>
        </div>
        </div> 
    </section>
    <section className="hidden md:block">
    <Image src="/images/contact/Storefront.webp" alt="hero2" width={1351} height={1164} className='h-auto w-xl object-contain'/>
    </section>  
    </div>
  )
}

export default page