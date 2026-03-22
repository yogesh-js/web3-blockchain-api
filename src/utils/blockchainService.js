const { ethers } = require('ethers');

const RPC_URL = process.env.ETH_RPC_URL || 'https://ethereum-rpc.publicnode.com';
const USDT_CONTRACT_ADDRESS = '0xdAC17F958D2ee523a2206206994597C13D831ec7';
const USDT_ABI = [
    'function balanceOf(address) view returns (uint256)',
    'function decimals() view returns (uint8)',
    'function symbol() view returns (string)',
    'function name() view returns (string)',
];

const provider = new ethers.JsonRpcProvider(RPC_URL);
const usdtContract = new ethers.Contract(USDT_CONTRACT_ADDRESS, USDT_ABI, provider);

function createServiceError(message, statusCode = 500) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function getWalletBlockchainData(address) {
    if (!ethers.isAddress(address)) {
        throw createServiceError('Invalid Ethereum address', 400);
    }

    const normalizedAddress = ethers.getAddress(address);

    try {
        const [ethBalanceWei, tokenName, tokenSymbol, tokenDecimals, tokenBalanceRaw] = await Promise.all([
            provider.getBalance(normalizedAddress),
            usdtContract.name(),
            usdtContract.symbol(),
            usdtContract.decimals(),
            usdtContract.balanceOf(normalizedAddress),
        ]);

        return {
            address: normalizedAddress,
            ethBalance: ethers.formatEther(ethBalanceWei),
            token: {
                name: tokenName,
                symbol: tokenSymbol,
                balance: ethers.formatUnits(tokenBalanceRaw, tokenDecimals),
            },
        };
    } catch (error) {
        throw createServiceError(
            `Failed to fetch blockchain data from provider ${RPC_URL}: ${error.message}`,
            502
        );
    }
}

module.exports = {
    getWalletBlockchainData,
};
