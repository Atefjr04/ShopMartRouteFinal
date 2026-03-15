"use client"
import { Mail, MapPin, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-white">
      <div className="max-w-7xl mx-auto px-8 py-16">

        {/* Main Container */}
        <div className="flex flex-row justify-center items-start gap-8 w-304 h-72-5">

          {/* Column 1: Company Info */}
          <div className="flex flex-col items-start gap-4 w-[217.59px] h-72.5">

            {/* Logo */}
            <div className="flex flex-row items-center gap-0 w-[217.59px] h-8">
              <div className="bg-black text-white w-8 h-8 flex items-center justify-center rounded text-xl font-bold">
                S
              </div>
              <span className="text-xl font-bold text-black ml-3">ShopMart</span>
            </div>

            {/* Description */}
            <div className="flex flex-col items-start w-[217.59px] h-28.5">
              <p className="text-[14px] leading-6 text-[#4A5565]">
                Your one-stop destination for the latest technology, fashion, and lifestyle products. Quality guaranteed with fast shipping and excellent customer service.
              </p>
            </div>

            {/* Contact Info */}
            <div className="flex flex-col items-start gap-3 pt-2 w-[217.59px] h-28">

              <div className="flex flex-row items-center w-[217.59px] h-10">
                <MapPin className="w-5 h-4 text-[#4A5565] mr-2" />
                <span className="text-[14px] text-[#4A5565]">
                  123 Shop Street, October City, DC 12345
                </span>
              </div>

              <div className="flex flex-row items-center w-[217.59px] h-5">
                <Phone className="w-4 h-4 text-[#4A5565] mr-2" />
                <span className="text-[14px] text-[#4A5565]">
                  (+20) 01093333333
                </span>
              </div>

              <div className="flex flex-row items-center w-[217.59px] h-5">
                <Mail className="w-4 h-4 text-[#4A5565] mr-2" />
                <span className="text-[14px] text-[#4A5565]">
                  support@shopmart.com
                </span>
              </div>

            </div>
          </div>

          {/* Column 2: Shop */}
          <div className="flex flex-col items-start gap-4 w-[217.59px] h-72.5">
            <h3 className="text-[16px] font-bold text-black">SHOP</h3>

            <ul className="flex flex-col gap-2">
              <li><span className="text-[14px] text-[#4A5565]">Electronics</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Fashion</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Home & Garden</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Sports</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Deals</span></li>
            </ul>
          </div>

          {/* Column 3: Customer Service */}
          <div className="flex flex-col items-start gap-4 w-[217.61px] h-72.5">
            <h3 className="text-[16px] font-bold text-black">CUSTOMER SERVICE</h3>

            <ul className="flex flex-col gap-2">
              <li><span className="text-[14px] text-[#4A5565]">Contact Us</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Help Center</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Track Your Order</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Returns & Exchanges</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Size Guide</span></li>
            </ul>
          </div>

          {/* Column 4: About */}
          <div className="flex flex-col items-start gap-4 w-[217.59px] h-72.5">
            <h3 className="text-[16px] font-bold text-black">ABOUT</h3>

            <ul className="flex flex-col gap-2">
              <li><span className="text-[14px] text-[#4A5565]">About ShopMart</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Careers</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Press</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Investor Relations</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Sustainability</span></li>
            </ul>
          </div>

          {/* Column 5: Policies */}
          <div className="flex flex-col items-start gap-4 w-[217.61px] h-72.5">
            <h3 className="text-[16px] font-bold text-black">POLICIES</h3>

            <ul className="flex flex-col gap-2">
              <li><span className="text-[14px] text-[#4A5565]">Privacy Policy</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Terms of Service</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Cookie Policy</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Shipping Policy</span></li>
              <li><span className="text-[14px] text-[#4A5565]">Refund Policy</span></li>
            </ul>
          </div>

        </div>
      </div>
    </footer>
  )
}