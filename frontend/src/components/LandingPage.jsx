import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  Lock,
  Scale,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { BASE_HELPER_CONTRACTS, CONFIG, DEPLOYED_CONTRACTS } from '../config/contracts';
import MicroSlats from './ui/MicroSlats';
import FoldText from './ui/FoldText';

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

const QUICKSTART_TABS = [
  {
    id: 'ethers',
    label: 'Integrate (ethers.js)',
    hint: 'Wire any wallet in 3 calls: approve once on Base, set split rules, then receive WETH on Sepolia or Base.',
    code: `import { ethers } from "ethers";

const BASE_WETH = "${CONFIG.baseSepolia.wethAddress}";
const VAULT     = "${CONFIG.baseSepolia.vaultAddress}";
const SEP_WETH  = "${CONFIG.sepolia.wethAddress}";

// 1. Base Sepolia: 1-time approval for wallet auto-pull
const baseWeth = new ethers.Contract(BASE_WETH, ["function approve(address,uint256)"], baseSigner);
await (await baseWeth.approve(VAULT, ethers.MaxUint256)).wait();

// 2. Base Sepolia: configure 50% USDC / 30% sUSDC / 20% WETH, 5 WETH cap, $2,000/ETH floor
const vault = new ethers.Contract(
  VAULT,
  ["function setMyPolicy(uint256,uint256,uint256,uint256)"],
  baseSigner
);
await (await vault.setMyPolicy(5000, 3000, ethers.parseEther("5"), ethers.parseEther("2000"))).wait();

// 3. Sepolia (or Base Sepolia): any incoming WETH transfer >= 0.01 WETH auto-splits in ~2s
const sepWeth = new ethers.Contract(SEP_WETH, ["function transfer(address,uint256)"], sepoliaSigner);
await (await sepWeth.transfer(recipientAddress, ethers.parseEther("0.25"))).wait();`,
  },
  {
    id: 'solidity',
    label: 'Solidity ABI',
    hint: 'User-facing entrypoints on PaycheckVault (Base Sepolia) and telemetry views on PaycheckReactive (Lasna).',
    code: `// Base Sepolia — PaycheckVault (${CONFIG.baseSepolia.vaultAddress})
interface IPaycheckVault {
    function setMyPolicy(uint256 stableBps, uint256 yieldBps, uint256 maxCap, uint256 minOutPerEth) external;
    function deposit(uint256 amount) external;
    function withdraw(address token, uint256 amount) external;
    function balances(address user) external view returns (uint256 weth, uint256 usdc, uint256 sUsdc);
    function getPolicy(address user) external view returns (uint256, uint256, uint256, uint256, bool);
    event MultiBucketAllocated(address indexed recipient, address indexed caller, uint256 totalProcessed, uint256 stableOut, uint256 yieldOut, uint256 retainedIn, uint256 timestamp);
}

// Reactive Lasna — PaycheckReactive (${CONFIG.lasna.reactiveAddress})
interface IPaycheckReactive {
    function pendingInflow(address user) external view returns (uint256);
    function lastTriggeredAt(address user) external view returns (uint256);
    function minInflowThreshold() external view returns (uint256);
    function cooldownPeriod() external view returns (uint256);
}`,
  },
  {
    id: 'cli',
    label: 'CLI Verify',
    hint: 'Clone, run all 15 unit + property tests, audit live gas/wiring, and fire a real cross-chain loop.',
    code: `git clone https://github.com/MoriMomo/PaycheckVault
cd PaycheckVault
npm install

# 1. Run 15 Hardhat unit, replay, dust-spam, and 50-run BPS accounting tests
npm test

# 2. Verify live Lasna REACT + Base Sepolia proxy gas & cross-chain wiring
node scripts/preflight.js

# 3. Fire a live 1.0 WETH Sepolia -> Lasna -> Base Sepolia loop
cp .env.example .env   # add PRIVATE_KEY
npx hardhat run scripts/send-paycheck.js --network sepolia`,
  },
];

function ContractCard({ contract, copiedKey, onCopy }) {
  return (
    <div className="bg-[#121016] border border-white/[0.08] p-5 rounded-xl space-y-3">
      <div className="flex justify-between items-center gap-2 text-xs">
        <span className={`font-medium ${contract.titleClass}`}>{contract.name}</span>
        <span className="font-mono px-2 py-0.5 rounded bg-[#1c1922] text-[#8e8999] tabular-nums">
          {contract.chainId}
        </span>
      </div>
      {contract.role && <div className="text-xs text-[#8e8999]">{contract.role}</div>}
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
  const [activeQuickstart, setActiveQuickstart] = useState('ethers');

  const wethUsd = protocolTvl.weth * CONFIG.ethUsdRate;
  const rawTotalTvlUsd = protocolTvl.usdc + protocolTvl.sUsdc + wethUsd;
  const usdcShare = rawTotalTvlUsd > 0 ? Math.round((protocolTvl.usdc / rawTotalTvlUsd) * 100) : 0;
  const yieldShare = rawTotalTvlUsd > 0 ? Math.round((protocolTvl.sUsdc / rawTotalTvlUsd) * 100) : 0;
  const wethShare = rawTotalTvlUsd > 0 ? Math.max(0, 100 - usdcShare - yieldShare) : 0;

  const activeSnippet = QUICKSTART_TABS.find((t) => t.id === activeQuickstart) || QUICKSTART_TABS[0];

  const handleCopy = (key, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-16 pb-16 bg-black text-[#ededed]">
      {/* 1. HERO SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Interactive <MicroSlats /> WebGL Wave */}
          <div className="lg:col-span-5">
            <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[540px] bg-black rounded-xl overflow-hidden">
              <MicroSlats
                preset="swell"
                color="#9929EA"
                glintColor="#FF5FCF"
                backgroundColor="#000000"
                slatWidth={10}
                slatHeight={25}
                gap={3}
                roundness={0.75}
                interactive
                cursorStrength={1}
                cursorSize={40}
                swirl={0}
                trail={1.4}
                lean={0}
                intro
              />
            </div>
          </div>

          {/* Right: Direct Product Copy, 2 Actions, Live Vault Snapshot */}
          <div className="lg:col-span-7 space-y-6 lg:border-l lg:border-white/[0.08] lg:pl-10">
            <div className="space-y-4">
              <h1 className="font-display text-[36px] sm:text-[48px] lg:text-[56px] font-medium tracking-[-0.03em] text-[#ededed] leading-[1.05]">
                <FoldText
                  {...SECTION_FOLD_PROPS}
                  trigger="mount"
                  text="Auto-split incoming WETH across chains in 2 seconds"
                />
              </h1>

              <p className="text-base sm:text-lg text-[#a8a4b3] leading-relaxed max-w-[38rem]">
                Send WETH on Ethereum Sepolia or Base Sepolia. PaycheckReactive filters dust and queues cooldown bursts on Lasna, then PaycheckVault atomically swaps your approved Base WETH into USDC, sUSDC yield, and retained WETH — zero keepers, zero backend.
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
                href="#quickstart"
                className="h-11 px-5 rounded-lg text-sm font-normal bg-[#121016] hover:bg-[#1c1922] text-[#ededed] border border-white/[0.08] transition-[background-color,transform] duration-150 active:scale-[0.98] inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5FCF]"
              >
                <Terminal className="w-4 h-4 text-[#FF5FCF]" strokeWidth={1.5} />
                <span>Developer quickstart</span>
              </a>
            </div>

            {/* Live Protocol TVL & Verified End-to-End Proofs */}
            <div className="bg-[#121016] border border-white/[0.08] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FAEB92]" />
                  <span className="text-xs font-medium text-[#ededed]">
                    Protocol TVL · Base Sepolia
                  </span>
                </div>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#1c1922] text-[#a8a4b3] tabular-nums">
                  ${Math.round(rawTotalTvlUsd).toLocaleString('en-US')} locked
                </span>
              </div>

              {/* Live Contract Balances */}
              <div className="grid grid-cols-3 gap-4 pt-1">
                <div>
                  <div className="text-xs text-[#a8a4b3]">USDC reserve</div>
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
                  <div className="text-xs text-[#a8a4b3]">WETH reserve</div>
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
                <span className="text-[#a8a4b3]">15/15 live loops · 2s median (p50)</span>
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

      {/* 2. HOW CROSS-CHAIN SETTLEMENT WORKS */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 space-y-6">
        <div className="border-t border-white/[0.08] pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.15] font-medium text-[#ededed] tracking-[-0.02em]">
              <FoldText {...SECTION_FOLD_PROPS} text="What happens when a paycheck arrives" />
            </h2>
          </div>
          <div className="font-mono text-xs px-3 py-1 rounded bg-[#121016] border border-white/[0.08] text-[#a8a4b3] tabular-nums w-fit">
            11155111 / 84532 → 5318007 → 84532
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: Dual-Chain Origin */}
          <div
            className={`p-5 rounded-xl border transition-[background-color,border-color] duration-150 flex flex-col justify-between gap-4 ${loopPhase === 'sepolia'
              ? 'bg-[#1c1922] border-[#FAEB92]/60'
              : 'bg-[#121016] border-white/[0.08]'
              }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[#1c1922] text-[#ededed]">1. Dual-chain inflow</span>
                <span className="text-[#8e8999] tabular-nums">11155111 / 84532</span>
              </div>
              <h3 className="font-display text-base font-medium text-[#ededed]">
                <FoldText {...CARD_FOLD_PROPS} text="You receive WETH" />
              </h3>
              <p className="text-sm text-[#a8a4b3] leading-relaxed">
                Someone sends WETH to your wallet on Ethereum Sepolia or Base Sepolia. The ERC-20 token emits a <code className="font-mono text-xs text-[#FAEB92]">Transfer(from, to, value)</code> log that Reactive picks up automatically.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-black border border-white/[0.08] font-mono text-xs text-[#a8a4b3] truncate">
              <span className="text-[#8e8999]">Watch </span>
              <span className="text-[#ededed]">to == your wallet</span>
            </div>
          </div>

          {/* Step 2: Reactive Brain (Lasna Omni) */}
          <div
            className={`p-5 rounded-xl border transition-[background-color,border-color] duration-150 flex flex-col justify-between gap-4 ${loopPhase === 'lasna'
              ? 'bg-[#1c1922] border-[#FF5FCF]/60'
              : 'bg-[#121016] border-white/[0.08]'
              }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[#1c1922] text-[#FF5FCF]">2. Lasna check</span>
                <span className="text-[#8e8999] tabular-nums">5318007</span>
              </div>
              <h3 className="font-display text-base font-medium text-[#ededed]">
                <FoldText {...CARD_FOLD_PROPS} text="Filters, queue, and IDs" />
              </h3>
              <p className="text-sm text-[#a8a4b3] leading-relaxed">
                PaycheckReactive runs <code className="font-mono text-xs text-[#ededed]">react(LogRecord)</code> under <code className="font-mono text-xs text-[#ededed]">onlySystem</code>, blocks dust below 0.01 WETH, queues rapid inflows in <code className="font-mono text-xs text-[#ededed]">pendingInflow</code> during the 30s cooldown, and dispatches a deterministic <code className="font-mono text-xs text-[#FF5FCF]">paycheckId</code>.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-black border border-white/[0.08] font-mono text-xs text-[#a8a4b3] truncate">
              <span className="text-[#8e8999]">SYSTEM </span>
              <span className="text-[#FF5FCF]">0x8888...8888</span>
            </div>
          </div>

          {/* Step 3: Destination (Base Sepolia) */}
          <div
            className={`p-5 rounded-xl border transition-[background-color,border-color] duration-150 flex flex-col justify-between gap-4 ${loopPhase === 'base'
              ? 'bg-[#1c1922] border-[#FAEB92]/60'
              : 'bg-[#121016] border-white/[0.08]'
              }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[#9929EA] text-white">3. Base split</span>
                <span className="text-[#8e8999] tabular-nums">84532</span>
              </div>
              <h3 className="font-display text-base font-medium text-[#ededed]">
                <FoldText {...CARD_FOLD_PROPS} text="Auto-pull and DEX swap" />
              </h3>
              <p className="text-sm text-[#a8a4b3] leading-relaxed">
                Base Omni Proxy invokes PaycheckVault, which pulls any shortfall from your approved Base WETH wallet, checks cap and slippage bounds, and atomically swaps into USDC reserve, sUSDC yield, and retained WETH.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-black border border-white/[0.08] font-mono text-xs text-[#a8a4b3] truncate">
              <span className="text-[#8e8999]">Vault </span>
              <span className="text-[#FAEB92]">
                {CONFIG.baseSepolia.vaultAddress.slice(0, 6)}...{CONFIG.baseSepolia.vaultAddress.slice(-4)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DEVELOPER QUICKSTART */}
      <section id="quickstart" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-t border-white/[0.08] pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.15] font-medium text-[#ededed] tracking-[-0.02em]">
              <FoldText {...SECTION_FOLD_PROPS} text="Developer quickstart" />
            </h2>
            <p className="text-sm text-[#a8a4b3]">
              {activeSnippet.hint}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {QUICKSTART_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveQuickstart(tab.id)}
                className={`h-9 px-3.5 rounded-lg text-xs font-mono transition-colors duration-150 cursor-pointer border ${
                  activeQuickstart === tab.id
                    ? 'bg-[#1c1922] text-[#FAEB92] border-[#FAEB92]/40'
                    : 'bg-[#121016] text-[#a8a4b3] border-white/[0.08] hover:text-[#ededed]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#121016] border border-white/[0.08] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.08] bg-black/60 text-xs font-mono">
            <span className="text-[#8e8999]">{activeSnippet.label}</span>
            <button
              type="button"
              onClick={() => handleCopy(`quickstart-${activeSnippet.id}`, activeSnippet.code)}
              className="inline-flex items-center gap-1.5 text-[#a8a4b3] hover:text-[#ededed] transition-colors duration-150 cursor-pointer"
            >
              {copiedKey === `quickstart-${activeSnippet.id}` ? (
                <Check className="w-3.5 h-3.5 text-[#FAEB92]" strokeWidth={1.5} />
              ) : (
                <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
              <span>{copiedKey === `quickstart-${activeSnippet.id}` ? 'Copied' : 'Copy snippet'}</span>
            </button>
          </div>
          <pre className="p-4 sm:p-5 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono text-[#ededed]">
            <code>{activeSnippet.code}</code>
          </pre>
        </div>
      </section>

      {/* 4. PROTOCOL ARCHITECTURE & GUARDRAILS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-t border-white/[0.08] pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.15] font-medium text-[#ededed] tracking-[-0.02em]">
            <FoldText {...SECTION_FOLD_PROPS} text="What the contracts enforce" />
          </h2>
        </div>

        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {[
            {
              index: '01',
              icon: Layers,
              tag: 'Split rules',
              title: 'Three buckets in one callback',
              desc: 'Each Base Sepolia callback splits payouts into USDC for near-term expenses, sUSDC for yield, and liquid WETH using your configured percentages (50% / 30% / 20% by default).',
              tagClass: 'text-[#FAEB92]',
            },
            {
              index: '02',
              icon: ShieldAlert,
              tag: 'Spam filter',
              title: 'Dust floor and cooldown queue',
              desc: 'PaycheckReactive filters transfers below 0.01 WETH (DUST_THRESHOLD) and queues rapid inflows arriving inside the 30-second cooldown in pendingInflow so they flush automatically on the next valid run.',
              tagClass: 'text-[#FF5FCF]',
            },
            {
              index: '03',
              icon: Scale,
              tag: 'Swap limits',
              title: 'Per-callback cap and slippage floor',
              desc: 'PaycheckVault caps each swap with maxSingleAllocation and reverts on Base Sepolia if DEX output falls below minStableOutPerInput.',
              tagClass: 'text-[#ededed]',
            },
            {
              index: '04',
              icon: Lock,
              tag: 'Access control',
              title: 'Restricted to your bound Reactive contract',
              desc: 'PaycheckVault uses dual onlyServiceProvider and onlyCallbackSender checks so only the Base Omni Proxy forwarding calls from your PaycheckReactive contract can move vault funds.',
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

      {/* 5. VERIFIED CONTRACT REGISTRY (EXPANDED BY DEFAULT) */}
      <section id="contracts" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-t border-white/[0.08] pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.15] font-medium text-[#ededed] tracking-[-0.02em]">
              <FoldText {...SECTION_FOLD_PROPS} text="Deployed contracts" />
            </h2>
            <p className="text-sm text-[#a8a4b3]">
              All 7 verified addresses across Ethereum Sepolia, Reactive Lasna, and Base Sepolia
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#121016] border border-white/[0.08] text-[#8e8999] w-fit">
            7 contracts · Omni v4
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DEPLOYED_CONTRACTS.map((contract) => (
            <ContractCard key={contract.key} contract={contract} copiedKey={copiedKey} onCopy={handleCopy} />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BASE_HELPER_CONTRACTS.map((contract) => (
            <ContractCard key={contract.key} contract={contract} copiedKey={copiedKey} onCopy={handleCopy} />
          ))}
        </div>

        <p className="text-xs font-mono text-[#8e8999]">
          Note: Lasna PaycheckReactive and Base Sepolia sUSDC share 0x58aB...fE14 via deterministic CREATE at the same deployer nonce on separate chains.
        </p>
      </section>
    </div>
  );
}
