import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  Lock,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { BASE_HELPER_CONTRACTS, CONFIG, DEPLOYED_CONTRACTS } from '../config/contracts';
import BagiLogo from './ui/BagiLogo';
import MicroSlats from './ui/MicroSlats';
import FoldText from './ui/FoldText';

gsap.registerPlugin(ScrollTrigger);

const SECTION_FOLD_PROPS = {
  foldStyle: 'paper',
  splitBy: 'char',
  hinge: 'top',
  trigger: 'scroll',
  foldAngle: 92,
  duration: 0.65,
  stagger: 0.03,
  staggerFrom: 'start',
  ease: 'power3.out',
  hoverRefold: false,
  refoldRadius: 140,
  refoldAngle: 45,
  perspective: 700,
  creaseShading: 0.55,
  fontSize: 'inherit',
  fontWeight: 500,
};

const CARD_FOLD_PROPS = {
  ...SECTION_FOLD_PROPS,
  duration: 0.55,
  stagger: 0.02,
  refoldRadius: 120,
  refoldAngle: 35,
};

const VERIFIED_PROOFS = {
  sepoliaTx: '0x5012fc15672f9c79ba19a2459b8c679f7a20e180d80595bf9e4935c670e01bab',
  lasnaTx: '0x9c9baa55e4d55341a7d65c44b4674941e80ce1863d5dc646f8ca294ebe0bfde2',
  baseTx: '0x7297fcd479ec70b2cd756bd69225c2878192bc7ab206f0296723a7bbfa2cff9f',
};

const DISPLAY_LABELS = {
  lasna: { name: 'BAGI-BAGI Watcher', role: 'Monitors incoming WETH' },
  base: { name: 'BAGI-BAGI Vault', role: 'Holds and splits your funds' },
  sepolia: { name: 'Sepolia WETH', role: 'Incoming paycheck token' },
  'base-weth': { name: 'Base WETH', role: 'Wallet auto-split token' },
  'base-usdc': { name: 'USDC', role: 'Spending cash bucket' },
  'base-susdc': { name: 'sUSDC', role: 'Yield savings bucket' },
  'base-dex': { name: 'Swap Router', role: 'Automatic token swap' },
};

function AddressCard({ contract, copiedKey, onCopy }) {
  const display = DISPLAY_LABELS[contract.key] || { name: contract.name, role: contract.role };
  return (
    <div className="bg-[#121016] border border-white/[0.08] p-5 rounded-xl space-y-3">
      <div className="flex justify-between items-center gap-2 text-xs">
        <span className={`font-medium ${contract.titleClass}`}>{display.name}</span>
        <span className="font-mono px-2 py-0.5 rounded bg-[#1c1922] text-[#8e8999] tabular-nums">
          {contract.chainId}
        </span>
      </div>
      {display.role && <div className="text-xs text-[#8e8999]">{display.role}</div>}
      <div
        title={contract.address}
        className="font-mono text-xs text-[#ededed] bg-black px-3 py-2.5 rounded-lg border border-white/[0.08] tabular-nums"
      >
        {`${contract.address.slice(0, 10)}...${contract.address.slice(-8)}`}
      </div>
      <div className="flex justify-between items-center pt-1 text-xs font-mono">
        <button
          type="button"
          onClick={() => onCopy(contract.key, contract.address)}
          className="inline-flex items-center gap-1.5 text-[#a8a4b3] hover:text-[#ededed] transition-colors duration-150 cursor-pointer"
        >
          {copiedKey === contract.key ? (
            <Check className="w-4 h-4 text-[#FAEB92]" strokeWidth={1.5} />
          ) : (
            <Copy className="w-4 h-4" strokeWidth={1.5} />
          )}
          <span>{copiedKey === contract.key ? 'Copied' : 'Copy'}</span>
        </button>
        <a
          href={contract.explorerUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[#FAEB92] hover:underline"
        >
          <span>{contract.explorerName}</span>
          <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
        </a>
      </div>
    </div>
  );
}

export default function LandingPage({
  onLaunchApp,
  protocolTvl = { usdc: 0, sUsdc: 0, weth: 0 },
  loopPhase = 'idle',
}) {
  const [copiedKey, setCopiedKey] = useState(null);
  const heroRef = useRef(null);
  const introRef = useRef(null);
  const logoBadgeRef = useRef(null);
  const logoDockRef = useRef(null);

  useEffect(() => {
    if (!heroRef.current || !logoBadgeRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const getDelta = () => {
      const badge = logoBadgeRef.current;
      const dock = logoDockRef.current;
      if (!badge || !dock) return { x: 0, y: 0 };
      const b = badge.getBoundingClientRect();
      const d = dock.getBoundingClientRect();
      const curX = Number(gsap.getProperty(badge, 'x')) || 0;
      const curY = Number(gsap.getProperty(badge, 'y')) || 0;
      return {
        x: d.left + d.width / 2 - (b.left + b.width / 2) + curX,
        y: d.top + d.height / 2 - (b.top + b.height / 2) + curY,
      };
    };

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      gsap.to(logoBadgeRef.current, {
        x: () => getDelta().x,
        y: () => getDelta().y,
        scale: 0.72,
        ease: 'power1.inOut',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          endTrigger: introRef.current,
          end: 'center center',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
    });
    mm.add('(max-width: 1023px)', () => {
      gsap.to(logoBadgeRef.current, {
        y: 36,
        scale: 0.9,
        ease: 'power1.inOut',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    });

    return () => mm.revert();
  }, []);

  const wethUsd = protocolTvl.weth * CONFIG.ethUsdRate;
  const rawTotalTvlUsd = protocolTvl.usdc + protocolTvl.sUsdc + wethUsd;
  const usdcShare = rawTotalTvlUsd > 0 ? Math.round((protocolTvl.usdc / rawTotalTvlUsd) * 100) : 0;
  const yieldShare = rawTotalTvlUsd > 0 ? Math.round((protocolTvl.sUsdc / rawTotalTvlUsd) * 100) : 0;
  const wethShare = rawTotalTvlUsd > 0 ? Math.max(0, 100 - usdcShare - yieldShare) : 0;

  const handleCopy = (key, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-16 pb-16 bg-black text-[#ededed]">
      {/* 1. FULL-SCREEN MICROSLATS HERO WITH CENTERED LOGO */}
      <section ref={heroRef} className="relative z-20 w-full h-[calc(100vh-3.5rem)] lg:h-screen min-h-[560px] bg-black">
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <MicroSlats
            preset="swell"
            color="#9929EA"
            glintColor="#FF5FCF"
            backgroundColor="#000000"
            slatWidth={18}
            slatHeight={44}
            gap={5}
            roundness={0.75}
            interactive
            cursorStrength={1}
            cursorSize={55}
            swirl={0}
            trail={1.4}
            lean={0}
            intro
          />
        </div>

        {/* Centered BAGI-BAGI Logo */}
        <div className="relative z-10 h-full w-full flex flex-col items-center justify-center px-4 pointer-events-none">
          <div ref={logoBadgeRef} className="p-7 sm:p-9 rounded-3xl bg-black/80 border border-white/[0.12] flex flex-col items-center gap-3 will-change-transform">
            <BagiLogo className="w-24 h-24 sm:w-32 sm:h-32" />
            <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.28em] text-[#FAEB92]">
              BAGI-BAGI
            </span>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT INTRO & LIVE SNAPSHOT */}
      <section ref={introRef} className="max-w-6xl mx-auto px-4 sm:px-6 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-4">
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#FAEB92]">
                BAGI-BAGI
              </div>

              <h1 className="font-display text-[36px] sm:text-[48px] lg:text-[54px] font-medium tracking-[-0.03em] text-[#ededed] leading-[1.05]">
                <FoldText
                  {...SECTION_FOLD_PROPS}
                  trigger="mount"
                  text="BAGI-BAGI splits your crypto paycheck in 2 seconds"
                />
              </h1>

              <p className="text-base sm:text-lg text-[#a8a4b3] leading-relaxed max-w-[38rem]">
                Receive WETH on Ethereum Sepolia or Base Sepolia. BAGI-BAGI automatically splits your approved Base WETH into USDC for spending, sUSDC for yield, and WETH to hold, with no manual swaps or bots.
              </p>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLaunchApp}
                className="h-11 px-6 rounded-lg text-sm font-medium bg-[#FAEB92] hover:bg-[#fdf2b0] text-black transition-[background-color,transform] duration-150 active:scale-[0.98] inline-flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAEB92]"
              >
                <span>Open treasury</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              </button>

              <a
                href="#how-it-works"
                className="h-11 px-5 rounded-lg text-sm font-normal bg-[#121016] hover:bg-[#1c1922] text-[#ededed] border border-white/[0.08] transition-[background-color,transform] duration-150 active:scale-[0.98] inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5FCF]"
              >
                <span>How it works</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            {/* Desktop landing dock for the scrolling BAGI-BAGI logo */}
            <div ref={logoDockRef} aria-hidden="true" className="hidden lg:flex items-center justify-center h-36" />

            {/* Live Protocol TVL & Verified End-to-End Proofs */}
            <div className="bg-[#121016] border border-white/[0.08] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FAEB92]" />
                  <span className="text-xs font-medium text-[#ededed]">
                    BAGI-BAGI TVL · Base Sepolia
                  </span>
                </div>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#1c1922] text-[#a8a4b3] tabular-nums">
                  ${Math.round(rawTotalTvlUsd).toLocaleString('en-US')} locked
                </span>
              </div>

              {/* Live Balances */}
              <div className="grid grid-cols-3 gap-4 pt-1">
                <div>
                  <div className="text-xs text-[#a8a4b3]">USDC spending</div>
                  <div className="text-lg sm:text-xl font-mono font-medium text-[#FAEB92] tabular-nums mt-1">
                    ${protocolTvl.usdc.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#a8a4b3]">sUSDC yield</div>
                  <div className="text-lg sm:text-xl font-mono font-medium text-[#FF5FCF] tabular-nums mt-1">
                    ${protocolTvl.sUsdc.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#a8a4b3]">WETH held</div>
                  <div className="text-lg sm:text-xl font-mono font-medium text-[#ededed] tabular-nums mt-1">
                    {protocolTvl.weth.toFixed(2)} WETH
                  </div>
                </div>
              </div>

              {/* 3-Band Solid Composition Bar */}
              <div className="h-2.5 w-full rounded bg-black p-0.5 border border-white/[0.08] flex gap-0.5 overflow-hidden">
                <div style={{ width: `${usdcShare}%` }} className="h-full rounded-[2px] bg-[#FAEB92]" />
                <div style={{ width: `${yieldShare}%` }} className="h-full rounded-[2px] bg-[#FF5FCF]" />
                <div style={{ width: `${wethShare}%` }} className="h-full rounded-[2px] bg-[#9929EA]" />
              </div>

              {/* Real Verified Cross-Chain Tx Links */}
              <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#a8a4b3]">15/15 live runs, 2s median</span>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`${CONFIG.sepolia.explorer}/tx/${VERIFIED_PROOFS.sepoliaTx}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1c1922] text-[#ededed] hover:text-[#FAEB92] transition-colors duration-150"
                  >
                    <span>Sepolia</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                  <a
                    href={`${CONFIG.lasna.explorer}/tx/${VERIFIED_PROOFS.lasnaTx}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1c1922] text-[#FF5FCF] hover:text-white transition-colors duration-150"
                  >
                    <span>Lasna</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                  <a
                    href={`${CONFIG.baseSepolia.explorer}/tx/${VERIFIED_PROOFS.baseTx}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1c1922] text-[#FAEB92] hover:text-white transition-colors duration-150"
                  >
                    <span>Base</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW BAGI-BAGI WORKS */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 space-y-6">
        <div className="border-t border-white/[0.08] pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.15] font-medium text-[#ededed] tracking-[-0.02em]">
              <FoldText {...SECTION_FOLD_PROPS} text="How BAGI-BAGI works" />
            </h2>
          </div>
          <div className="font-mono text-xs px-3 py-1 rounded bg-[#121016] border border-white/[0.08] text-[#a8a4b3] tabular-nums w-fit">
            Sepolia or Base → Lasna → Base
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: Money arrives */}
          <div
            className={`p-5 rounded-xl border transition-[background-color,border-color] duration-150 flex flex-col justify-between gap-4 ${loopPhase === 'sepolia'
              ? 'bg-[#1c1922] border-[#FAEB92]/60'
              : 'bg-[#121016] border-white/[0.08]'
              }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[#1c1922] text-[#ededed]">1. Money arrives</span>
                <span className="text-[#8e8999]">Sepolia / Base</span>
              </div>
              <h3 className="font-display text-base font-medium text-[#ededed]">
                <FoldText {...CARD_FOLD_PROPS} text="You receive WETH" />
              </h3>
              <p className="text-sm text-[#a8a4b3] leading-relaxed">
                Someone sends WETH to your wallet on Ethereum Sepolia or Base Sepolia. BAGI-BAGI detects the incoming transfer automatically.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-black border border-white/[0.08] font-mono text-xs text-[#a8a4b3] truncate">
              <span className="text-[#8e8999]">Trigger </span>
              <span className="text-[#ededed]">Incoming WETH</span>
            </div>
          </div>

          {/* Step 2: Safety check */}
          <div
            className={`p-5 rounded-xl border transition-[background-color,border-color] duration-150 flex flex-col justify-between gap-4 ${loopPhase === 'lasna'
              ? 'bg-[#1c1922] border-[#FF5FCF]/60'
              : 'bg-[#121016] border-white/[0.08]'
              }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[#1c1922] text-[#FF5FCF]">2. Safety check</span>
                <span className="text-[#8e8999]">Lasna</span>
              </div>
              <h3 className="font-display text-base font-medium text-[#ededed]">
                <FoldText {...CARD_FOLD_PROPS} text="BAGI-BAGI filters spam" />
              </h3>
              <p className="text-sm text-[#a8a4b3] leading-relaxed">
                BAGI-BAGI ignores tiny dust transfers under 0.01 WETH, queues rapid back-to-back deposits during a 30-second cooldown, and passes valid payouts forward.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-black border border-white/[0.08] font-mono text-xs text-[#a8a4b3] truncate">
              <span className="text-[#8e8999]">Checks </span>
              <span className="text-[#FF5FCF]">0.01 WETH min, 30s cooldown</span>
            </div>
          </div>

          {/* Step 3: Auto-split */}
          <div
            className={`p-5 rounded-xl border transition-[background-color,border-color] duration-150 flex flex-col justify-between gap-4 ${loopPhase === 'base'
              ? 'bg-[#1c1922] border-[#FAEB92]/60'
              : 'bg-[#121016] border-white/[0.08]'
              }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[#9929EA] text-white">3. Auto-split</span>
                <span className="text-[#8e8999]">Base Sepolia</span>
              </div>
              <h3 className="font-display text-base font-medium text-[#ededed]">
                <FoldText {...CARD_FOLD_PROPS} text="Your wallet splits the payout" />
              </h3>
              <p className="text-sm text-[#a8a4b3] leading-relaxed">
                BAGI-BAGI pulls your approved Base WETH, checks your personal safety limits, and swaps it into USDC for spending, sUSDC for yield, and retained WETH (50%, 30%, and 20% by default).
              </p>
            </div>
            <div className="p-3 rounded-lg bg-black border border-white/[0.08] font-mono text-xs text-[#a8a4b3] truncate">
              <span className="text-[#8e8999]">Default </span>
              <span className="text-[#FAEB92]">50% USDC · 30% sUSDC · 20% WETH</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BUILT-IN PROTECTIONS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-t border-white/[0.08] pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.15] font-medium text-[#ededed] tracking-[-0.02em]">
            <FoldText {...SECTION_FOLD_PROPS} text="Built-in protections" />
          </h2>
        </div>

        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {[
            {
              index: '01',
              icon: Layers,
              tag: 'Split rules',
              title: 'Three buckets in one move',
              desc: 'Every payout splits into USDC for near-term bills, sUSDC for yield, and liquid WETH using your chosen percentages.',
              tagClass: 'text-[#FAEB92]',
            },
            {
              index: '02',
              icon: ShieldAlert,
              tag: 'Spam filter',
              title: 'Dust filter and cooldown queue',
              desc: 'BAGI-BAGI blocks transfers under 0.01 WETH and queues rapid deposits inside the 30-second window so nothing gets dropped.',
              tagClass: 'text-[#FF5FCF]',
            },
            {
              index: '03',
              icon: Scale,
              tag: 'Swap limits',
              title: 'Max amount and price floor',
              desc: 'BAGI-BAGI stops any single split above your chosen WETH limit and cancels the swap if the market price drops below your floor.',
              tagClass: 'text-[#ededed]',
            },
            {
              index: '04',
              icon: Lock,
              tag: 'Wallet safety',
              title: 'Only you control your funds',
              desc: 'BAGI-BAGI isolates balances and split rules per wallet address. Only the verified cross-chain relay can run your split, and you can withdraw anytime.',
              tagClass: 'text-[#FAEB92]',
            },
          ].map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.index}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline"
              >
                <div className="md:col-span-4 flex items-center gap-3">
                  <span className="font-mono text-xs text-[#8e8999] tabular-nums w-6">{spec.index}</span>
                  <Icon className="w-4 h-4 shrink-0 text-[#8e8999]" strokeWidth={1.5} />
                  <span className={`font-mono text-xs px-2.5 py-0.5 rounded bg-[#121016] border border-white/[0.08] ${spec.tagClass}`}>
                    {spec.tag}
                  </span>
                </div>
                <div className="md:col-span-8 space-y-2">
                  <h3 className="font-display text-base sm:text-lg font-medium text-[#ededed] tracking-tight">
                    <FoldText {...CARD_FOLD_PROPS} text={spec.title} />
                  </h3>
                  <p className="text-sm text-[#a8a4b3] leading-relaxed">
                    {spec.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. VERIFIED ADDRESSES */}
      <section id="contracts" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-t border-white/[0.08] pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.15] font-medium text-[#ededed] tracking-[-0.02em]">
              <FoldText {...SECTION_FOLD_PROPS} text="Verified addresses" />
            </h2>
            <p className="text-sm text-[#a8a4b3]">
              Public BAGI-BAGI addresses on Ethereum Sepolia, Reactive Lasna, and Base Sepolia
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#121016] border border-white/[0.08] text-[#8e8999] w-fit">
            7 verified addresses
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DEPLOYED_CONTRACTS.map((contract) => (
            <AddressCard key={contract.key} contract={contract} copiedKey={copiedKey} onCopy={handleCopy} />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BASE_HELPER_CONTRACTS.map((contract) => (
            <AddressCard key={contract.key} contract={contract} copiedKey={copiedKey} onCopy={handleCopy} />
          ))}
        </div>
      </section>
    </div>
  );
}
