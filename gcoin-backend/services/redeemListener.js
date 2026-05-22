const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');
const redis = require('../config/redis');
const RedeemLedger = require('../middleware/RedeemLedger');

const loadAbi = () => {
  const candidates = [
    path.join(__dirname, '..', 'abi.json'),
    path.join(__dirname, '..', 'abi', 'GCoin.json'),
    path.join(__dirname, '..', 'abi', 'gcoin.json'),
  ];

  for (const abiPath of candidates) {
    if (fs.existsSync(abiPath)) {
      return JSON.parse(fs.readFileSync(abiPath, 'utf8'));
    }
  }

  throw new Error(`RedeemListener ABI not found. Tried:\n${candidates.join('\n')}`);
};

const startRedeemListener = () => {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const GCoinABI = loadAbi();
  const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, GCoinABI, provider);
  const redeemFilter = contract.filters.Redeemed();

  let lastProcessedBlock = 0;
  let pollingTimer = null;

  const handleRedeemLog = async (log) => {
    const parsed = contract.interface.parseLog(log);
    const { user, amount, redeemId } = parsed.args;
    const txHash = log.transactionHash;
    const gcnUnits = Number(amount);
    const amountINR = gcnUnits / 100;

    console.log(`[REDEEM] ${user} | ₹${amountINR} | redeemId: ${redeemId} | tx: ${txHash}`);

    try {
      await RedeemLedger.create({
        walletAddress: user,
        gcnUnits,
        amountINR,
        redeemId,
        utrRef: '',
        txHash,
        blockNumber: log.blockNumber,
        status: 'pending',
      });
      console.log(`[REDEEM] ✅ Saved | ₹${amountINR} pending payout`);
    } catch (err) {
      if (err.code === 11000) {
        console.warn('[REDEEM] Duplicate txHash — already recorded');
      } else {
        console.error('[REDEEM] DB error:', err);
      }
    }
  };

  const LAST_REDEEM_BLOCK_KEY = 'redeem-listener:last-processed-block';
  const MAX_BLOCK_RANGE = 10;
  let lastProcessedBlockLoaded = false;

  const loadLastProcessedBlock = async () => {
    if (lastProcessedBlockLoaded) return;
    lastProcessedBlockLoaded = true;

    if (redis) {
      const stored = await redis.get(LAST_REDEEM_BLOCK_KEY);
      if (stored) {
        lastProcessedBlock = Number(stored);
      }
    }
  };

  const saveLastProcessedBlock = async (blockNumber) => {
    lastProcessedBlock = blockNumber;
    if (redis) {
      await redis.set(LAST_REDEEM_BLOCK_KEY, String(blockNumber));
    }
  };

  const pollRedeemEvents = async () => {
    try {
      await loadLastProcessedBlock();

      const latestBlock = await provider.getBlockNumber();
      if (!lastProcessedBlock) {
        lastProcessedBlock = Math.max(latestBlock - 1, 0);
      }

      const fromBlock = lastProcessedBlock + 1;
      if (fromBlock > latestBlock) {
        return;
      }

      const baseFilter = {
        address: process.env.CONTRACT_ADDRESS,
        topics: redeemFilter.topics,
      };

      let currentFrom = fromBlock;
      while (currentFrom <= latestBlock) {
        const currentTo = Math.min(currentFrom + MAX_BLOCK_RANGE - 1, latestBlock);
        const filter = {
          ...baseFilter,
          fromBlock: currentFrom,
          toBlock: currentTo,
        };

        console.log(`[REDEEM LISTENER] Checking blocks ${currentFrom} -> ${currentTo}`);
        const logs = await provider.getLogs(filter);

        for (const log of logs) {
          await handleRedeemLog(log);
        }

        await saveLastProcessedBlock(currentTo);
        currentFrom = currentTo + 1;
      }
    } catch (err) {
      console.error('[REDEEM LISTENER] Poll error:', err);
    }
  };

  provider.on('error', (error) => {
    console.error('[REDEEM LISTENER] Provider error — reconnecting in 10s', error);
    if (pollingTimer) clearInterval(pollingTimer);
    setTimeout(startRedeemListener, 10000);
  });

  pollingTimer = setInterval(pollRedeemEvents, 10000);
  pollRedeemEvents();

  console.log('[REDEEM LISTENER] Active');
};

module.exports = { startRedeemListener };