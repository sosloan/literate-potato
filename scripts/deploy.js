const hre = require("hardhat");

async function main() {
  console.log("Deploying AffiliateMarketing contract...");
  
  const AffiliateMarketing = await hre.ethers.getContractFactory("AffiliateMarketing");
  const affiliateMarketing = await AffiliateMarketing.deploy();
  
  await affiliateMarketing.waitForDeployment();
  const affiliateAddress = await affiliateMarketing.getAddress();
  
  console.log("AffiliateMarketing deployed to:", affiliateAddress);
  
  console.log("\nDeploying BettingNFTCampaign contract...");
  
  const BettingNFTCampaign = await hre.ethers.getContractFactory("BettingNFTCampaign");
  const nftCampaign = await BettingNFTCampaign.deploy();
  
  await nftCampaign.waitForDeployment();
  const nftAddress = await nftCampaign.getAddress();
  
  console.log("BettingNFTCampaign deployed to:", nftAddress);
  
  console.log("\n=== Deployment Summary ===");
  console.log("AffiliateMarketing:", affiliateAddress);
  console.log("BettingNFTCampaign:", nftAddress);
  console.log("\nSave these addresses to your .env file:");
  console.log(`AFFILIATE_CONTRACT_ADDRESS=${affiliateAddress}`);
  console.log(`NFT_CONTRACT_ADDRESS=${nftAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

