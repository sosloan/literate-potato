// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract BettingNFTCampaign is ERC1155, Ownable {
    uint256 public constant BRONZE_BADGE = 0;
    uint256 public constant SILVER_BADGE = 1;
    uint256 public constant GOLD_BADGE = 2;
    uint256 public constant DIAMOND_BADGE = 3;
    uint256 public constant LEGENDARY_BADGE = 4;
    
    struct Campaign {
        string name;
        uint256 startTime;
        uint256 endTime;
        uint256 requiredBets;
        uint256 requiredVolume;
        uint256 rewardTokenId;
        uint256 maxSupply;
        uint256 minted;
        string metadataURI;
    }
    
    mapping(uint256 => Campaign) public campaigns;
    mapping(address => mapping(uint256 => bool)) public claimed;
    mapping(address => uint256) public userPoints;
    
    uint256 public nextCampaignId;
    
    event CampaignCreated(uint256 indexed campaignId, string name);
    event NFTClaimed(address indexed user, uint256 indexed campaignId, uint256 tokenId);
    event PointsEarned(address indexed user, uint256 points);
    
    constructor() ERC1155("https://api.example.com/nft/{id}.json") {}
    
    function createCampaign(
        string memory name,
        uint256 duration,
        uint256 requiredBets,
        uint256 requiredVolume,
        uint256 rewardTokenId,
        uint256 maxSupply
    ) external onlyOwner {
        uint256 campaignId = nextCampaignId++;
        
        campaigns[campaignId] = Campaign({
            name: name,
            startTime: block.timestamp,
            endTime: block.timestamp + duration,
            requiredBets: requiredBets,
            requiredVolume: requiredVolume,
            rewardTokenId: rewardTokenId,
            maxSupply: maxSupply,
            minted: 0,
            metadataURI: ""
        });
        
        emit CampaignCreated(campaignId, name);
    }
    
    function claimNFT(uint256 campaignId, uint256 bets, uint256 volume) external {
        Campaign storage campaign = campaigns[campaignId];
        
        require(block.timestamp <= campaign.endTime, "Campaign ended");
        require(!claimed[msg.sender][campaignId], "Already claimed");
        require(bets >= campaign.requiredBets, "Insufficient bets");
        require(volume >= campaign.requiredVolume, "Insufficient volume");
        require(campaign.minted < campaign.maxSupply, "Max supply reached");
        
        claimed[msg.sender][campaignId] = true;
        campaign.minted++;
        
        _mint(msg.sender, campaign.rewardTokenId, 1, "");
        
        // Award points based on tier
        uint256 points = calculatePoints(campaign.rewardTokenId);
        userPoints[msg.sender] += points;
        
        emit NFTClaimed(msg.sender, campaignId, campaign.rewardTokenId);
        emit PointsEarned(msg.sender, points);
    }
    
    function calculatePoints(uint256 tokenId) internal pure returns (uint256) {
        if (tokenId == LEGENDARY_BADGE) return 1000;
        if (tokenId == DIAMOND_BADGE) return 500;
        if (tokenId == GOLD_BADGE) return 200;
        if (tokenId == SILVER_BADGE) return 100;
        return 50; // Bronze
    }
}

