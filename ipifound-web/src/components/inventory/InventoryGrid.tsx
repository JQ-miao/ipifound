"use client";

import { useRef, useState } from "react";
import { CONSULTANTS, QrCode } from "@/components/home/Contact";

type Item = { src: string; alt: string };

export function InventoryGrid({ items }: { items: Item[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Item | null>(null);

  function open(item: Item) {
    setSelected(item);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <ul className="mt-[30px] grid grid-cols-4 gap-[16px]">
        {items.map((item) => (
          <li key={item.src} className="h-[248px] w-[236px]">
            <button
              type="button"
              onClick={() => open(item)}
              aria-haspopup="dialog"
              aria-label={`${item.alt}，咨询这个灵感`}
              className="group relative block size-full cursor-pointer overflow-hidden bg-white outline-offset-4 transition-[transform,box-shadow] duration-150 hover:-translate-y-[4px] hover:shadow-[6px_6px_0_#333441] active:translate-y-0 active:shadow-[2px_2px_0_#333441]"
            >
              <img decoding="async" loading="lazy" src={item.src} alt="" width={236} height={248} className="size-full object-cover" />
              <span className="pointer-events-none absolute inset-0 border-[3px] border-transparent transition-colors group-hover:border-ink" />
              <span className="font-hand pointer-events-none absolute bottom-[12px] left-1/2 -translate-x-1/2 translate-y-[8px] rounded-full border-2 border-ink bg-lucky-yellow px-[14px] py-[6px] text-[16px] leading-none whitespace-nowrap opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-active:bg-radio group-active:text-white">
                喜欢这个？找我们聊聊
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-labelledby="inventory-contact-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[760px] max-w-[calc(100vw-32px)] overflow-visible rounded-[20px] border-4 border-ink bg-white p-0 text-ink shadow-[10px_10px_0_#333441] backdrop:bg-ink/60"
      >
        <div className="relative flex gap-[36px] p-[36px]">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="关闭"
            className="absolute -top-[22px] -right-[22px] flex size-[44px] cursor-pointer items-center justify-center rounded-full border-[3px] border-ink bg-lucky-yellow text-[24px] leading-none transition-colors hover:text-radio active:bg-radio active:text-white"
          >
            <svg viewBox="0 0 20 20" className="size-[18px]" aria-hidden>
              <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>

          {selected ? (
            <figure className="relative w-[236px] shrink-0 -rotate-[3deg]">
              <span aria-hidden className="absolute -top-[12px] left-1/2 z-10 h-[24px] w-[88px] -translate-x-1/2 rotate-[4deg] bg-lucky-yellow/90" />
              <img src={selected.src} alt={selected.alt} width={236} height={248} className="h-[248px] w-[236px] border-[3px] border-ink object-cover" />
            </figure>
          ) : null}

          <div className="flex flex-col">
            <p className="font-nav text-[18px] leading-none font-semibold text-[#dab74c]">Contact Us</p>
            <h2 id="inventory-contact-title" className="mt-[10px] text-[28px] leading-[1.3] font-bold">
              喜欢这个灵感？
            </h2>
            <p className="mt-[6px] text-[16px] leading-[1.5]">扫码联系顾问，帮你把它变成自己的品牌。</p>
            <div className="mt-[20px] flex flex-col gap-[20px]">
              {CONSULTANTS.map((consultant) => (
                <div key={consultant.character} className="flex items-center gap-[16px]">
                  <img src={consultant.character} alt="" aria-hidden width={56} height={64} className="h-[64px] w-[56px] object-contain" />
                  <p className="font-hand w-[110px] text-[17px] leading-[1.3] whitespace-nowrap">{consultant.title}</p>
                  {consultant.codes.map((code) => (
                    <QrCode key={code.src} {...code} />
                  ))}
                </div>
              ))}
            </div>
            <p className="mt-[16px] text-[14px] leading-none text-ink/70">在线时段：周一至周五 9:00 - 18:00</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
