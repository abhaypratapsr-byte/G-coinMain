const { ethers } = require('ethers');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

class BlockchainService {
  constructor() {
    this.provider = null;
    this.wallet = null;
    this.contract = null;
    this.initialized = false;
    this.initPromise = null;
    this.cachedDecimals = null;
  }

  /**
   * Initializes the blockchain service.
   * Uses a singleton promise pattern to prevent multiple simultaneous initializations.
   */
  initialize() {
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        if (this.initialized) return;

        // Initialize provider
        this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        console.log('✅ Web3 Provider initialized');

        // Initialize wallet
        this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
        console.log(`🔑 Wallet address: ${this.wallet.address}`);

        // Load ABI asynchronously - Performance improvement
        const abiPath = path.join(__dirname, '..', 'abi.json');
        const abiData = await fs.promises.readFile(abiPath, 'utf8');
        const abi = JSON.parse(abiData);

        // Initialize contract
        this.contract = new ethers.Contract(
          process.env.CONTRACT_ADDRESS,
          abi,
          this.wallet
        );
        console.log(`📜 Contract address: ${process.env.CONTRACT_ADDRESS}`);

        // Test connection
        const network = await this.provider.getNetwork();
        console.log(`⛓️ Network: ${network.name} (chainId: ${network.chainId})`);

        this.initialized = true;
      } catch (error) {
        console.error('❌ Blockchain initialization error:', error.message);
        this.initPromise = null; // Reset promise to allow retry on failure
        throw error;
      }
    })();

    return this.initPromise;
  }

  /**
   * Returns the token decimals, cached after the first call.
   * Saves ~50-100ms per transaction request by avoiding redundant RPC calls.
   */
  async getDecimals() {
    if (this.cachedDecimals !== null) return this.cachedDecimals;

    await this.initialize();
    try {
      const decimals = await this.contract.decimals();
      this.cachedDecimals = Number(decimals);
      return this.cachedDecimals;
    } catch (error) {
      console.error('Error getting decimals:', error);
      throw error;
    }
  }

  async getBalance(address) {
  await this.initialize();
  try {
    const balance = await this.contract.balanceOf(address);
    const decimals = await this.getDecimals();

    return ethers.formatUnits(balance, decimals);
  } catch (error) {
    console.error('Error getting balance:', error);
    throw error;
  }
}

  async mintTokens(toAddress, amount, orderId) {
    await this.initialize();
    try {
      if (!orderId) {
        throw new Error('orderId is required for minting');
      }
      const decimals = await this.getDecimals();
      const amountInWei = ethers.parseUnits(amount.toString(), decimals);

      console.log(`🪙 Minting ${amount} GCoin to ${toAddress}...`);
      
      const tx = await this.contract.mint(toAddress, amountInWei, orderId);
      console.log(`⏳ Transaction sent: ${tx.hash}`);
       if (!tx.hash) throw new Error("Mint transaction failed");
      const receipt = await tx.wait();
      console.log(`✅ Minting confirmed in block ${receipt.blockNumber}`);
      
      return {
        success: true,
        txHash: receipt.hash || receipt.transactionHash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error minting tokens:', error);
      throw error;
    }
  }

  async burnTokens(fromAddress, amount) {
  await this.initialize();

  try {
    const decimals = await this.getDecimals();
    const amountInWei = ethers.parseUnits(amount.toString(), decimals);

    console.log(`🔥 Burning ${amount} GCoin from ${fromAddress}...`);

    const balance = await this.contract.balanceOf(fromAddress);

    if (balance < amountInWei) {
      throw new Error(
        `Insufficient balance. Has: ${ethers.formatUnits(balance, decimals)}, Needs: ${amount}`
      );
    }

    const tx = await this.contract.burnFrom(fromAddress, amountInWei);

    if (!tx.hash) throw new Error("Burn transaction failed");

    const receipt = await tx.wait();

    return {
      success: true,
      txHash: receipt.transactionHash
    };

  } catch (error) {
    console.error('Error burning tokens:', error);
    throw error;
  }
}
  async getTransactionReceipt(txHash) {
    await this.initialize();
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      return receipt;
    } catch (error) {
      console.error('Error getting transaction receipt:', error);
      throw error;
    }
  }

  async estimateGas(method, ...args) {
    await this.initialize();
    try {
      const gasEstimate = await this.contract[method].estimateGas(...args);
      return gasEstimate;
    } catch (error) {
      console.error('Error estimating gas:', error);
      throw error;
    }
  }

  async pause() {
    await this.initialize();
    const tx = await this.contract.pause();
    return await tx.wait();
  }

  async unpause() {
    await this.initialize();
    const tx = await this.contract.unpause();
    return await tx.wait();
  }

  async blacklist(address, reason) {
    await this.initialize();
    const tx = await this.contract.blacklist(address, reason);
    return await tx.wait();
  }

  async unBlacklist(address) {
    await this.initialize();
    const tx = await this.contract.unBlacklist(address);
    return await tx.wait();
  }

  async verifyKYC(address) {
    await this.initialize();
    const tx = await this.contract.verifyKYC(address);
    return await tx.wait();
  }

  async revokeKYC(address) {
    await this.initialize();
    const tx = await this.contract.revokeKYC(address);
    return await tx.wait();
  }

  async setMaxSupply(newMax) {
    await this.initialize();
    const decimals = await this.getDecimals();
    const amountInWei = ethers.parseUnits(newMax.toString(), decimals);
    const tx = await this.contract.setMaxSupply(amountInWei);
    return await tx.wait();
  }

  async setMinRedeemAmount(newMin) {
    await this.initialize();
    const decimals = await this.getDecimals();
    const amountInWei = ethers.parseUnits(newMin.toString(), decimals);
    const tx = await this.contract.setMinRedeemAmount(amountInWei);
    return await tx.wait();
  }

  async adminBurn(account, amount) {
    await this.initialize();
    const decimals = await this.getDecimals();
    const amountInWei = ethers.parseUnits(amount.toString(), decimals);
    const tx = await this.contract.adminBurn(account, amountInWei);
    return await tx.wait();
  }

  async getContractStatus() {
    await this.initialize();
    const [paused, maxSupply, totalSupply, minRedeem, kycRequired] = await Promise.all([
      this.contract.paused(),
      this.contract.maxSupply(),
      this.contract.totalSupply(),
      this.contract.minRedeemAmount(),
      this.contract.kycRequired()
    ]);
    const decimals = await this.getDecimals();
    return {
      paused,
      maxSupply: ethers.formatUnits(maxSupply, decimals),
      totalSupply: ethers.formatUnits(totalSupply, decimals),
      minRedeem: ethers.formatUnits(minRedeem, decimals),
      kycRequired
    };
  }
}

// Export singleton instance
const blockchainService = new BlockchainService();
module.exports = blockchainService;