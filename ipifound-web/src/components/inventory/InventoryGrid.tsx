"use client";

import { useRef, useState } from "react";
import { CONSULTANTS, QrCode } from "@/components/home/Contact";
import { playSound } from "@/lib/sound-engine";

const PAGE_SIZE = 12;

export type InventoryGridItem = {
  id: string;
  src: string;
  alt: string;
  fit: "cover" | "contain";
  bg?: string;
};

function imageClass(item: InventoryGridItem): string {
  if (item.fit === "contain") {
    return item.bg ? "size-full object-contain" : "size-full object-contain p-[14px]";
  }
  return "size-full object-cover";
}

export function InventoryGrid({ items }: { items: InventoryGridItem[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const [selected, setSelected] = useState<InventoryGridItem | null>(null);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visibleItems = items.slice(start, start + PAGE_SIZE);

  function open(item: InventoryGridItem) {
    playSound("dialogOpen");
    setSelected(item);
    dialogRef.current?.showModal();
  }

  function goToPage(nextPage: number) {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === currentPage) return;
    playSound("tabSwitch");
    setPage(clamped);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <>
      <ul ref={gridRef} className="mt-[30px] grid grid-cols-4 gap-[16px]">
        {visibleItems.map((item, index) => (
          <li key={item.id} className="h-[248px] w-[236px]">
            <button
              type="button"
              onClick={() => open(item)}
              data-sound-hover="cardHover"
              data-sound-index={index}
              aria-haspopup="dialog"
              aria-label={`${item.alt}，咨询这个灵感`}
              style={{ backgroundColor: item.bg ?? "#ffffff" }}
              className="group relative block size-full cursor-pointer overflow-hidden outline-offset-4 transition-[transform,box-shadow] duration-150 hover:-translate-y-[4px] hover:shadow-[6px_6px_0_#333441] active:translate-y-0 active:shadow-[2px_2px_0_#333441]"
            >
              <img
                decoding="async"
                loading="lazy"
                src={item.src}
                alt=""
                width={236}
                height={248}
                className={imageClass(item)}
              />
              <span className="pointer-events-none absolute inset-0 border-[3px] border-transparent transition-colors group-hover:border-ink" />
              <span className="font-hand pointer-events-none absolute bottom-[12px] left-1/2 -translate-x-1/2 translate-y-[8px] rounded-full border-2 border-ink bg-lucky-yellow px-[14px] py-[6px] text-[16px] leading-none whitespace-nowrap opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-active:bg-radio group-active:text-white">
                喜欢这个？找我们聊聊
              </span>
            </button>
          </li>
        ))}
      </ul>

      {totalPages > 1 ? (
        <nav
          aria-label="灵感库存分页"
          className="mt-[36px] flex h-[40px] items-center justify-end gap-[8px] text-[16px]"
        >
          <span className="mr-[32px] whitespace-nowrap">
            共{totalPages}页，{items.length}个灵感
          </span>
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            data-sound-hover="hover"
            aria-label="上一页"
            className="project-page cursor-pointer bg-white disabled:pointer-events-none disabled:opacity-40"
          >
            ←
          </button>
          {Array.from({ length: totalPages }, (_, index) => {
            const n = index + 1;
            const active = n === currentPage;
            return (
              <button
                key={n}
                type="button"
                onClick={() => goToPage(n)}
                data-sound-hover="hover"
                aria-label={`第 ${n} 页`}
                aria-current={active ? "page" : undefined}
                className={`project-page cursor-pointer ${active ? "bg-lucky-yellow" : "bg-white"}`}
              >
                {n}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            data-sound-hover="hover"
            aria-label="下一页"
            className="project-page cursor-pointer bg-white disabled:pointer-events-none disabled:opacity-40"
          >
            →
          </button>
        </nav>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-labelledby="inventory-contact-title"
        onClose={() => playSound("dialogClose")}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[760px] max-w-[calc(100vw-32px)] overflow-visible rounded-[20px] border-4 border-ink bg-white p-0 text-ink shadow-[10px_10px_0_#333441] backdrop:bg-ink/60"
      >
        <div className="relative flex gap-[36px] p-[36px]">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            data-sound-hover="hover"
            aria-label="关闭"
            className="absolute -top-[22px] -right-[22px] flex size-[44px] cursor-pointer items-center justify-center rounded-full border-[3px] border-ink bg-lucky-yellow text-[24px] leading-none transition-colors hover:text-radio active:bg-radio active:text-white"
          >
            <svg viewBox="0 0 20 20" className="size-[18px]" aria-hidden>
              <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>

          {selected ? (
            <figure
              data-sound-hover="cardHover"
              data-sound-click="click"
              className="relative w-[236px] shrink-0 -rotate-[3deg] cursor-pointer transition-transform duration-150 hover:rotate-0 active:scale-[0.98]"
            >
              <span aria-hidden className="absolute -top-[12px] left-1/2 z-10 h-[24px] w-[88px] -translate-x-1/2 rotate-[4deg] bg-lucky-yellow/90" />
              <div
                style={{ backgroundColor: selected.bg ?? "#ffffff" }}
                className="h-[248px] w-[236px] overflow-hidden border-[3px] border-ink"
              >
                <img
                  src={selected.src}
                  alt={selected.alt}
                  width={236}
                  height={248}
                  className={imageClass(selected)}
                />
              </div>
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
