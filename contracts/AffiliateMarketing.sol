// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract AffiliateMarketing is ERC721, Ownable {
    struct Affiliate {
        address wallet;
        string code;
        uint256 tier; // 1: Bronze, 2: Silver, 3: Gold, 4: Diamond
        uint256 totalReferred;
        uint256 totalVolume;
        uint256 commission;
        uint256 earnings;
        bool verified;
        string socialHandle;
        uint256 nftTokenId;
    }
    
    struct Campaign {
        string name;
        uint256 startDate;
        uint256 endDate;
        uint256 budget;
        uint256 spent;
        uint256[] commissionRates; // Per tier
        bool active;
    }
    
    mapping(string => Affiliate) public affiliates;
    mapping(address => string) public walletToCode;
    mapping(string => Campaign) public campaigns;
    mapping(address => uint256) public pendingWithdrawals;
    
    uint256 private nextTokenId = 1;
    uint256 public constant TIER_BRONZE_THRESHOLD = 10;
    uint256 public constant TIER_SILVER_THRESHOLD = 50;
    uint256 public constant TIER_GOLD_THRESHOLD = 200;
    uint256 public constant TIER_DIAMOND_THRESHOLD = 1000;
    
    event AffiliateRegistered(address indexed wallet, string code);
    event ReferralTracked(string indexed code, address user, uint256 amount);
    event CommissionPaid(string indexed code, uint256 amount);
    event TierUpgraded(string indexed code, uint256 newTier);
    event NFTMinted(address indexed affiliate, uint256 tokenId);
    
    constructor() ERC721("BettingAffiliate", "BAFF") {}
    
    function registerAffiliate(string memory code, string memory socialHandle) 
        external 
        returns (uint256) 
    {
        require(bytes(code).length > 0, "Invalid code");
        require(affiliates[code].wallet == address(0), "Code taken");
        
        uint256 tokenId = nextTokenId++;
        _safeMint(msg.sender, tokenId);
        
        affiliates[code] = Affiliate({
            wallet: msg.sender,
            code: code,
            tier: 1,
            totalReferred: 0,
            totalVolume: 0,
            commission: 10, // 10% base
            earnings: 0,
            verified: false,
            socialHandle: socialHandle,
            nftTokenId: tokenId
        });
        
        walletToCode[msg.sender] = code;
        
        emit AffiliateRegistered(msg.sender, code);
        emit NFTMinted(msg.sender, tokenId);
        
        return tokenId;
    }
    
    function trackReferral(
        string memory code, 
        address user, 
        uint256 betAmount
    ) external {
        Affiliate storage aff = affiliates[code];
        require(aff.wallet != address(0), "Invalid affiliate");
        
        aff.totalReferred++;
        aff.totalVolume += betAmount;
        
        // Calculate commission
        uint256 commission = (betAmount * aff.commission) / 100;
        aff.earnings += commission;
        pendingWithdrawals[aff.wallet] += commission;
        
        // Check for tier upgrade
        updateTier(code);
        
        emit ReferralTracked(code, user, betAmount);
    }
    
    function updateTier(string memory code) internal {
        Affiliate storage aff = affiliates[code];
        uint256 oldTier = aff.tier;
        
        if (aff.totalReferred >= TIER_DIAMOND_THRESHOLD) {
            aff.tier = 4;
            aff.commission = 25; // 25% commission
        } else if (aff.totalReferred >= TIER_GOLD_THRESHOLD) {
            aff.tier = 3;
            aff.commission = 20; // 20% commission
        } else if (aff.totalReferred >= TIER_SILVER_THRESHOLD) {
            aff.tier = 2;
            aff.commission = 15; // 15% commission
        }
        
        if (aff.tier > oldTier) {
            emit TierUpgraded(code, aff.tier);
        }
    }
    
    function withdrawCommission() external {
        uint256 amount = pendingWithdrawals[msg.sender];
        require(amount > 0, "No pending commission");
        
        pendingWithdrawals[msg.sender] = 0;
        payable(msg.sender).transfer(amount);
        
        emit CommissionPaid(walletToCode[msg.sender], amount);
    }
    
    function verifyInfluencer(string memory code) external onlyOwner {
        affiliates[code].verified = true;
        affiliates[code].commission = 30; // 30% for verified influencers
    }
}

