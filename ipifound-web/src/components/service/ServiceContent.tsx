import { SiteHeader } from "@/components/home/SiteHeader";
import { TrackingEyes } from "@/components/service/TrackingEyes";
import { AdvantagesVideo } from "@/components/service/AdvantagesVideo";
import { asset } from "@/lib/asset";
import { OutlinedLabel } from "@/components/ui/OutlinedLabel";
import type { ReactNode } from "react";

const STAGE_HEIGHT = 5876;

type Art = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  alt?: string;
};

function ArtLayer({ src, x, y, w, h, alt = "" }: Art) {
  return (
    <img
      src={asset(src)}
      loading={y < 1000 ? "eager" : "lazy"}
      decoding="async"
      alt={alt}
      width={Math.round(w)}
      height={Math.round(h)}
      className="pointer-events-none absolute max-w-none"
      style={{ left: x, top: y, width: w, height: h }}
    />
  );
}


const CARD_NUMS: { n: number; x: number; y: number; tx: number; ty: number }[] = [
  { n: 1, x: 376.984375, y: 3543.009765625, tx: 396.69138526916504, ty: 3550.9707083702087 },
  { n: 2, x: 636.4296875, y: 3543.009765625, tx: 651.0078125, ty: 3549.9453125 },
  { n: 3, x: 902.173828125, y: 3543.009765625, tx: 916.751953125, ty: 3549.9453125 },
  { n: 4, x: 376.984375, y: 3791.482421875, tx: 390.53515625, ty: 3798.41796875 },
  { n: 5, x: 636.4296875, y: 3791.482421875, tx: 652.033203125, ty: 3799.443359375 },
  { n: 6, x: 902.173828125, y: 3791.482421875, tx: 916.751953125, ty: 3798.41796875 },
];

const CARDS: Art[] = [
  { src: "/figma/service/card-1.svg", x: 365.84, y: 3534.63, w: 244.61, h: 233.47 },
  { src: "/figma/service/card-2.svg", x: 625.29, y: 3534.63, w: 244.61, h: 233.47 },
  { src: "/figma/service/card-3.svg", x: 891.03, y: 3534.63, w: 244.61, h: 233.47 },
  { src: "/figma/service/card-4.svg", x: 365.84, y: 3783.1, w: 244.61, h: 233.47 },
  { src: "/figma/service/card-5.svg", x: 625.29, y: 3783.1, w: 244.61, h: 233.47 },
  { src: "/figma/service/card-6.svg", x: 891.03, y: 3783.1, w: 244.61, h: 233.47 },
];

const CARD_ART: Art[] = [
  { src: "/figma/service/illu-1-cards.png", x: 412, y: 3547, w: 168, h: 118 },
  { src: "/figma/service/illu-2.png", x: 661.2, y: 3548.5, w: 173.4, h: 117.27 },
  { src: "/figma/service/illu-3.png", x: 954.64, y: 3554.29, w: 139.05, h: 123.12 },
  { src: "/figma/service/illu-4.png", x: 435.47, y: 3805.68, w: 119.02, h: 106.87 },
  { src: "/figma/service/illu-5.png", x: 686.85, y: 3817.99, w: 160.14, h: 105.76 },
  { src: "/figma/service/illu-6.png", x: 964.91, y: 3808.68, w: 104.66, h: 103.44 },
];

// Figma 201:2811-2816 title pills and 201:2952-2955 arrows between cards.
const TITLE_PILLS = [
  [395.5, 3669.2], [654.9, 3669.2], [920.6, 3669.2],
  [395.5, 3917.7], [654.9, 3917.7], [920.6, 3917.7],
] as const;
const CARD_ARROWS = [
  [599.6, 3628.2], [859.2, 3628.2], [599.6, 3876.6], [859.2, 3876.6],
] as const;

const CARD_COPY = [
  {
    title: "丰富的灵感现货库",
    titleBox: [406.74, 3676.39, 165],
    lines: [
      ["我们有丰富的灵感现货库", 405.71, 3711.28],
      ["减少从0开始的时间", 420.08, 3731.8],
    ],
  },
  {
    title: "个性化筛选",
    titleBox: [700.04, 3675.37, 103],
    lines: [
      ["主理人可以个性化匹配", 667.21, 3711.28],
      ["快速找到最适合自己的", 670.29, 3731.8],
    ],
  },
  {
    title: "智能匹配方案",
    titleBox: [954.5, 3675.37, 124],
    lines: [
      ["系统结合匹配信息", 952.45, 3711.28],
      ["从灵感库里筛选出适合的方案", 916.68, 3731.8],
    ],
  },
  {
    title: "匹配后直接优化",
    titleBox: [418.03, 3923.84, 144],
    lines: [
      ["从结果出发，只需简单优化", 396.71, 3959.75],
      ["更快定稿", 461.08, 3980.27],
    ],
  },
  {
    title: "前置知产+落地保护",
    titleBox: [663.11, 3923.84, 175],
    lines: [
      ["鲲图智权提前做好初步检索工作", 642, 3960],
      ["加快推进注册流程", 689, 3980.52],
    ],
  },
  {
    title: "一站式更省心",
    titleBox: [954.5, 3923.84, 124],
    lines: [
      ["设计+知产有效协同", 950.45, 3959.75],
      ["减少沟通、提高效率、落地更快", 908.68, 3980.27],
    ],
  },
] as const;

function SvgMark({
  src,
  x,
  y,
  w,
  h,
}: {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  return (
    <img
      src={asset(src)}
      loading={y < 1000 ? "eager" : "lazy"}
      decoding="async"
      alt=""
      width={w}
      height={h}
      className="pointer-events-none absolute max-w-none"
      style={{ left: x, top: y, width: w, height: h }}
    />
  );
}

/** Hand-drawn underline anchored to its words (offsets from the Figma line box), so it follows the text. */
function Underlined({ src, x, y, w, h, children }: { src: string; x: number; y: number; w: number; h: number; children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <img
        loading="lazy"
        decoding="async"
        src={asset(src)}
        alt=""
        aria-hidden
        width={w}
        height={h}
        className="pointer-events-none absolute max-w-none"
        style={{ left: x, top: y, width: w, height: h }}
      />
    </span>
  );
}

export function ServiceContent() {
  return (
    <div className="relative w-[1440px] text-ink" style={{ height: STAGE_HEIGHT }}>
      <img
        src={asset("/figma/service/wave.png")}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="full-bleed pointer-events-none absolute max-w-none"
        style={{ top: 2492, height: 212 }}
      />
      <ArtLayer
        src="/figma/service/origami.png"
        x={334.12}
        y={2968.2}
        w={776.48}
        h={617.95}
      />
      <ArtLayer src="/figma/service/about-bg.png" x={77} y={4229} w={1287} h={888} />
      <ArtLayer src="/figma/service/bg-process.png" x={0} y={144} w={1440} h={1890} />
      <TrackingEyes />
      <ArtLayer src="/figma/service/hanger.png" x={640} y={-1} w={167} h={210.83} />

      <div id="process" className="absolute scroll-mt-[120px]" style={{ left: 220, top: 510 }} />
      <ArtLayer
        src="/figma/service/flow-composite.png"
        alt="全服务流程"
        x={220}
        y={510}
        w={1000}
        h={1357.39}
      />

      <div
        className="absolute w-[336px] text-[16px] leading-[1.5] font-medium"
        style={{ left: 935, top: 2076 }}
      >
        <p>你明明是老板，</p>
        <p>最后却活成了项目群里的“传话筒”。</p>
        <p>
          设计说好看，知产说有风险，供应商说做不了。
          <br />
          你每天都在：“好的，我再同步一下。”
        </p>
        <p>别同步了！</p>
        <p>我们把品牌设计、知识产权、</p>
        <p>IP内容、品牌落地放在一起协同。</p>
        <p>
          好看，有人管。
          <br />
          风险，有人看。
          <br />
          版权，有人护。
          <br />
          周边，有人做。
        </p>
        <p>少开几个群，少来回沟通，少一点</p>
        <p>“我再问问另外一边”。</p>
        <p>
          我们不是把服务做得更多，
          <br />
          而是让你做品牌的时候——
        </p>
        <p>少操点心，多像个老板。</p>
      </div>

      <AdvantagesVideo />
      <ArtLayer
        src="/figma/service/wave-character.png"
        x={577}
        y={2382}
        w={322.5}
        h={241.04}
      />

      <div id="advantages" className="absolute scroll-mt-[120px]" style={{ left: 504, top: 3125 }} />
      <ArtLayer
        src="/design/text/title-advantage.svg"
        alt="品牌建立服务优势"
        x={504.21}
        y={3125.41}
        w={452}
        h={56}
      />
      <ArtLayer
        src="/figma/service/logo-advantage.png"
        alt="iPiFound × 鲲图智权"
        x={612.97}
        y={3189.93}
        w={222.85}
        h={64.83}
      />
      <ArtLayer
        src="/design/text/subtitle-advantage.svg"
        alt="设计公司 × 知识产权公司联合，让品牌从灵感到保护更高效，更安心。"
        x={496.87}
        y={3277.26}
        w={476}
        h={68}
      />
      {/* Figma 16:2612 / 16:2613 scribble underlines under subtitle */}
      <ArtLayer src="/figma/service/ul-adv-1.png" x={690.95} y={3347.04} w={142.62} h={12.31} />
      <ArtLayer src="/figma/service/ul-adv-2.png" x={854.09} y={3347.04} w={106.71} h={12.31} />
      <a
        href="#steps"
        data-sound-hover="hover"
        data-sound-click="click"
        className="group absolute flex items-center justify-center transition-transform duration-150 hover:-translate-y-[3px] hover:-rotate-1 active:translate-y-[1px] active:rotate-0"
        style={{ left: 566, top: 3403, width: 337.57, height: 61.14 }}
        aria-label="把复杂的工作提前备好"
      >
        <img
          loading="lazy"
          decoding="async"
          src={asset("/figma/service/ui/btn-search.svg")}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full max-w-none transition-[filter] duration-150 group-hover:drop-shadow-[4px_4px_0_#333441] group-active:brightness-75 group-active:drop-shadow-none"
          width={338}
          height={61}
        />
        <span className="absolute inset-y-[12.5%] left-[6.98%] z-10 flex items-center gap-[5.095px] leading-none text-white">
          <OutlinedLabel name="service-cta" />
          <img
            loading="lazy"
            decoding="async"
            src={asset("/figma/service/ui/btn-search-go.svg")}
            alt=""
            aria-hidden
            className="size-[30.57px] max-w-none"
            width={31}
            height={31}
          />
        </span>
      </a>
      <div id="steps" className="absolute scroll-mt-[24px]" style={{ left: 220, top: 3480 }} />

      <ArtLayer
        src="/figma/service/bubble-left.png"
        alt="好创意，更要被保护"
        x={307.21}
        y={2794}
        w={263.3}
        h={108.16}
      />
      {/* Figma 16:2618 + 16:2619 */}
      <ArtLayer
        src="/figma/service/bubble-right.png"
        alt="先筛选再优化更有效呦"
        x={933}
        y={2842}
        w={287}
        h={112}
      />
      <p
        className="font-hand absolute text-center text-[18px] leading-6 whitespace-nowrap text-ink"
        style={{ left: 955, top: 2877, width: 240 }}
      >
        先筛选再优化更有效呦
      </p>
      <ArtLayer src="/figma/service/pal-left.png" x={349.28} y={2901.73} w={216.58} h={220.94} />
      <ArtLayer src="/figma/service/pal-right.png" x={891.03} y={2958.17} w={213.24} h={181.64} />
      <ArtLayer
        src="/figma/service/bubble-bl.png"
        alt="好品牌，从这里开始！"
        x={220}
        y={3425}
        w={222.26}
        h={169.33}
      />
      <ArtLayer
        src="/figma/service/bubble-br.png"
        alt="从结果出发，更高效！"
        x={997.74}
        y={3359.35}
        w={222.26}
        h={93.9}
      />

      {/* Figma 16:2572 */}
      <ArtLayer
        src="/figma/service/whale.svg"
        x={990.38671875}
        y={3450.666015625}
        w={145.1835479736328}
        h={85.7817611694336}
      />
      {/* Figma 201:2640: complete mascot, including the exported stroke bounds. */}
      <ArtLayer
        src="/figma/service/mascot-advantages.svg"
        x={230.24}
        y={3571.89}
        w={137.079}
        h={151.561}
      />

      {CARDS.map((card) => (
        <ArtLayer key={`${card.x}-${card.y}`} {...card} />
      ))}
      {CARD_NUMS.map((badge) => (
        <div key={badge.n}>
          <div
            className="pointer-events-none absolute"
            style={{
              left: badge.x,
              top: badge.y,
              width: 50.27593231201172,
              height: 48.54227828979492,
              borderRadius: "50%",
              background: "#0080FE",
            }}
            aria-hidden
          />
          <p
            className="pointer-events-none absolute font-bold leading-none text-white"
            style={{
              left: badge.tx,
              top: badge.ty,
              fontSize: 38.14,
              fontFamily: 'var(--font-josefin), sans-serif',
            }}
          >
            {badge.n}
          </p>
        </div>
      ))}
      <ArtLayer src="/figma/service/whale-win-1.svg" x={981.322265625} y={3527.037109375} w={22.91857147216797} h={11.975234985351562} />
      <ArtLayer src="/figma/service/whale-win-2.svg" x={1079.140625} y={3527.037109375} w={22.91857147216797} h={11.975234985351562} />
      <ArtLayer src="/figma/service/card-deco-2596.svg" x={362.107421875} y={3607.85546875} w={12.31247329711914} h={21.853469848632812} />

      <ArtLayer {...CARD_ART[0]} />
      <ArtLayer src="/figma/service/illu-1a.png" x={466.25} y={3569.72} w={48.1} h={52.86} />
      <ArtLayer src="/figma/service/illu-1b.png" x={526.93} y={3601.49} w={47.12} h={44.43} />
      {CARD_ART.slice(1).map((art) => (
        <ArtLayer key={art.src} {...art} />
      ))}
      {CARD_ARROWS.map(([x, y]) => (
        <ArtLayer key={`${x}-${y}`} src="/figma/service/card-arrow.svg" x={x - 1.92} y={y - 1.67} w={50.21} h={51.25} />
      ))}
      {TITLE_PILLS.map(([x, y]) => (
        <div
          key={`${x}-${y}`}
          aria-hidden
          className="pointer-events-none absolute rounded-[17.443px] border-[2.052px] border-[#1960a7] bg-radio"
          style={{ left: x, top: y, width: 189.8, height: 34.9 }}
        />
      ))}
      {CARD_COPY.map((card) => (
        <div key={card.title}>
          <p
            className="font-hand absolute text-center text-[20.521px] leading-[21px] whitespace-nowrap text-white"
            style={{
              left: card.titleBox[0],
              top: card.titleBox[1],
              width: card.titleBox[2],
            }}
          >
            {card.title}
          </p>
          {card.lines.map(([text, x, y]) => (
            <p
              key={text}
              className="absolute text-[15.391px] leading-[23px] font-medium whitespace-nowrap"
              style={{ left: x, top: y }}
            >
              {text}
            </p>
          ))}
        </div>
      ))}

      <div id="about" className="absolute scroll-mt-[120px]" style={{ left: 551, top: 4117 }} />
      <ArtLayer
        src="/figma/service/title-about.png"
        alt="联合品牌介绍"
        x={551}
        y={4116.57}
        w={339}
        h={56}
      />
            <ArtLayer src="/figma/service/about-deco-vector.svg" x={592} y={4212} w={240} h={76} />
      <ArtLayer src="/figma/service/about-deco-ellipse.svg" x={669.5} y={4251.5} w={85} h={61} />
<ArtLayer
        src="/figma/service/logo-about.png"
        alt="iPiFound × 鲲图智权"
        x={585}
        y={4313}
        w={269.15}
        h={78.29}
      />
      <SvgMark src="/figma/service/about/logo-left.svg" x={360} y={4477} w={105.335} h={19.171} />
      <SvgMark src="/figma/service/about/logo-right.svg" x={812} y={4478} w={94.201} h={23.245} />

      <div
        className="absolute w-[372px] text-[16px] leading-[1.6] font-medium whitespace-nowrap"
        style={{ left: 357, top: 4522 }}
      >
        <p>我们是一家喜欢<Underlined src="/figma/service/about/ul-1.svg" x={6.49} y={22.67} w={51.163} h={6.19}>「发现」</Underlined>的公司。</p>
        <p>
          发现有趣的人，
          <br />
          发现新的审美，
          <br />
          发现没被认真对待的想法，
          <br />
          发现这个世界正在发生的一点点变化。
        </p>
        <p>把它们做成产品、设计、内容和体验。</p>
        <p>我们不太相信“所有事情本来就应该这样”。</p>
        <p>所以总喜欢多问一句：</p>
        <p>还有没有另一种可能？</p>
        <p>我们也不太想成为一家“正确”的公司。</p>
        <p>我们更想成为一家 有趣、有判断、有好奇心的公司。</p>
        <p>不因为大家都在做，就跟着做。</p>
        <p>不因为以前没人做，就不去做。</p>
        <p>IPIFOUND 不只是一个品牌。</p>
        <p>它是一种保持好奇的方法。</p>
        <p>
          <Underlined src="/figma/service/about/ul-2.svg" x={-5.93} y={26.55} w={138.282} h={9.885}>Find something.</Underlined>
          <br />
          <Underlined src="/figma/service/about/ul-3.svg" x={-4.31} y={26.97} w={134.743} h={10.421}>Make something.</Underlined>
          <br />
          <Underlined src="/figma/service/about/ul-4.svg" x={-6.08} y={31.48} w={161.154} h={7.879}>Become something.</Underlined>
        </p>
      </div>
      <div
        className="absolute w-[368px] text-[16px] leading-[1.6] font-medium whitespace-nowrap"
        style={{ left: 809, top: 4522 }}
      >
        <p>是一家让创意真正<Underlined src="/figma/service/about/ul-5.svg" x={6.26} y={22.11} w={66.981} h={7.063}>“属于你”</Underlined>的公司。</p>
        <p>我们相信，一个好名字、一套好设计、一个好想法，</p>
        <p>不应该只停留在“看起来不错”,</p>
        <p>更应该被确认、被保护，</p>
        <p>最终成为企业真正拥有的资产。</p>
        <p>所以，我们不只做商标、版权和知识产权服务，</p>
        <p>也和设计团队一起，</p>
        <p>从品牌诞生的第一步开始思考：它够不够独特？</p>
        <p>能不能被保护？未来能不能成为品牌的底气？</p>
        <p>我们不太想成为一家只帮客户递交材料、</p>
        <p>办理手续的公司，更希望成为一家懂设计、</p>
        <p>懂品牌，也懂知识产权的长期伙伴。</p>
        <p>让创意被看见，让品牌被记住，</p>
        <p>也让每一份认真创造的价值，都有清晰的归属。</p>
        <p className="h-[1.6em]" />
        <p><Underlined src="/figma/service/about/ul-6.svg" x={-2.67} y={27.41} w={157.381} h={7.9}>设计负责让品牌发生，</Underlined></p>
        <p><Underlined src="/figma/service/about/ul-7.svg" x={-4.42} y={32.16} w={193.089} h={6.229}>我们负责让它真正属于你。</Underlined></p>
      </div>

      <ArtLayer src="/figma/service/mascot-about.png" x={859} y={5036} w={102.36} h={141.23} />

      <div id="clients" className="absolute scroll-mt-[120px]" style={{ left: 220, top: 5247 }} />
      <ArtLayer src="/figma/service/mascot-clients.png" x={355} y={5225} w={156} h={100} />
      <ArtLayer
        src="/figma/service/clients-wall.png"
        alt="服务过的上帝们"
        x={220}
        y={5247}
        w={1001}
        h={552}
      />

      <div className="absolute inset-x-0 top-0 z-30">
        <SiteHeader active="service" />
      </div>
    </div>
  );
}
