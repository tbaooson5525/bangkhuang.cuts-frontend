import Image from "next/image";
import { LOGIN_BG } from "@/lib/constants/images";

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh overflow-y-auto">
      {/* bức tường gạch và bảng ảnh trong tiệm */}
      <div className="relative hidden w-[56%] shrink-0 md:block">
        <Image src={LOGIN_BG} alt="Bảng ảnh trên tường gạch của tiệm" fill priority placeholder="blur" sizes="56vw" className="object-cover" />
      </div>
      <p aria-hidden className="hidden self-center pl-6 text-xs tracking-[0.3em] text-sub [writing-mode:vertical-rl] lg:block">
        そうして、初めて「Bâng Khuâng」。
      </p>
      {children}
    </div>
  );
}
