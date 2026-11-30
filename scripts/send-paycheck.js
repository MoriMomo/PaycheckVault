import hardhat from "hardhat";
import { createRequire } from "module";
const { ethers } = hardhat;
const require = createRequire(import.meta.url);
const { ADDRESSES } = require("../addresses.cjs");

async function main() {
  const [sender] = await ethers.getSigners();
  if (!sender) throw new Error("No valid private key found in .env");
  console.log("========================================================");
  console.log("Triggering Live Volatile WETH Inflow on Sepolia");
  console.log("Sender / Deployer:", sender.address);

  const tokenAddress = process.env.SEPOLIA_TOKEN_ADDRESS || ADDRESSES.sepolia.token;
  const recipient = process.env.SEPOLIA_MONITORED_RECIPIENT || sender.address;
  const amountTokens = process.env.PAYCHECK_AMOUNT || "1.0";
  const amount = ethers.parseUnits(amountTokens, 18);

  if (!tokenAddress) {
    throw new Error("Missing SEPOLIA_TOKEN_ADDRESS in .env and addresses.cjs");
  }

  console.log(`- Token Address:      ${tokenAddress}`);
  console.log(`- Recipient Address:  ${recipient}`);
  console.log(`- Inflow Amount:      ${amountTokens} WETH`);

  const token = await ethers.getContractAt("MockERC20", tokenAddress);
  const sepBalance = await token.balanceOf(sender.address);
  if (sepBalance < amount) {
    const mintAmt = amount - sepBalance;
    console.log(`Minting ${ethers.formatEther(mintAmt)} test Sepolia WETH to ${sender.address}...`);
    await (await token.mint(sender.address, mintAmt)).wait();
  }

  // Check Base Sepolia vault/wallet sufficiency to warn before triggering a callback that cannot settle
  try {
    const baseProvider = new ethers.JsonRpcProvider(ADDRESSES.baseSepolia.rpcUrl);
    const baseVault = new ethers.Contract(
      ADDRESSES.baseSepolia.vault,
      ["function balances(address) view returns (uint256 weth, uint256 usdc, uint256 sUsdc)"],
      baseProvider
    );
    const baseWeth = new ethers.Contract(
      ADDRESSES.baseSepolia.weth,
      [
        "function balanceOf(address) view returns (uint256)",
        "function allowance(address,address) view returns (uint256)",
      ],
      baseProvider
    );
    const [vaultBal, walletBal, allowance] = await Promise.all([
      baseVault.balances(recipient),
      baseWeth.balanceOf(recipient),
      baseWeth.allowance(recipient, ADDRESSES.baseSepolia.vault),
    ]);
    const pullable = walletBal < allowance ? walletBal : allowance;
    const availableBaseWeth = vaultBal.weth + pullable;
    if (availableBaseWeth < amount) {
      console.warn(
        `\n⚠️  WARNING: Recipient Base Sepolia liquidity (${ethers.formatEther(availableBaseWeth)} WETH ` +
          `[vault=${ethers.formatEther(vaultBal.weth)}, auto-pullable=${ethers.formatEther(pullable)}]) ` +
          `is below ${amountTokens} WETH. Fund/approve Base WETH to avoid partial/empty settlement.\n`
      );
    }
  } catch {
    // Non-fatal if Base Sepolia RPC is temporarily unreachable
  }

  console.log("\nBroadcasting transaction...");
  const tx = await token.transfer(recipient, amount);
  console.log("Transaction Hash:", tx.hash);
  console.log("Waiting for confirmation on Sepolia...");
  await tx.wait();

  console.log("\n========================================================");
  console.log("SUCCESS! Volatile WETH Transfer emitted on Sepolia.");
  console.log(`View on Sepolia Etherscan: https://sepolia.etherscan.io/tx/${tx.hash}`);
  console.log("--------------------------------------------------------");
  console.log("What happens next (within 5-15 seconds):");
  console.log("1. Reactive Network (Lasna) catches the Transfer event.");
  console.log("2. Lasna enforces anti-dust threshold & cooldown guardrails.");
  console.log("3. Relayer executes Callback on Base Sepolia PaycheckVault.");
  console.log("4. Vault routes into Core USDC Reserve (50%), Yield sUSDC (30%), and Operating WETH (20%).");
  console.log("========================================================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
