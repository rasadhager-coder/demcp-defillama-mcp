import os
from typing import Any
import httpx
from mcp.server.fastmcp import FastMCP

# Baca PORT dari hosting (fallback ke 8080)
PORT = int(os.environ.get("PORT", "8080"))

# Bind ke 0.0.0.0 supaya bisa diakses dari luar container Docker
mcp = FastMCP("defillama-mcp", host="0.0.0.0", port=PORT)

# Constants
DEFI_API_BASE = "https://api.llama.fi"
COIN_API_BASE = "https://coins.llama.fi"
YIELDS_API_BASE = "https://yields.llama.fi"
USER_AGENT = "DEFI-MCP/1.0"


@mcp.tool(
    description="Retrieve a list of top DeFi protocols from DeFi Llama, limited to the first 20 results"
)
async def get_protocols() -> Any:
    """Get top 20 protocols from DefiLlama."""
    url = f"{DEFI_API_BASE}/protocols"
    data = await make_request(url)
    if isinstance(data, list):
        return data[:20]
    return {"error": "Gagal mengambil daftar protokol dari DefiLlama."}


@mcp.tool(
    description="Get Total Value Locked (TVL) information for a specific DeFi protocol"
)
async def get_protocol_tvl(protocol: str) -> Any:
    """Get a DeFi protocol's TVL by chain from DefiLlama.

    Args:
        protocol: protocol slug, e.g. "aave" or "uniswap"
    """
    url = f"{DEFI_API_BASE}/protocol/{protocol}"
    data = await make_request(url)
    if isinstance(data, dict) and "currentChainTvls" in data:
        return data["currentChainTvls"]
    return {"error": f"Data TVL untuk protokol '{protocol}' tidak ditemukan."}


@mcp.tool(
    description="Retrieve the latest 30 days of historical Total Value Locked (TVL) data for a specific blockchain"
)
async def get_chain_tvl(chain: str) -> Any:
    """Get a chain's latest 30 historical TVL entries.

    Args:
        chain: chain name, e.g. "ethereum", "bitcoin", or "bsc"
    """
    url = f"{DEFI_API_BASE}/v2/historicalChainTvl/{chain}"
    data = await make_request(url)
    if isinstance(data, list):
        return data[-30:]
    return {"error": f"Data TVL untuk chain '{chain}' tidak ditemukan."}


@mcp.tool(
    description="Get current price information for a specific token, e.g. ethereum:0xdF574c24545E5FfEcb9a659c229253D4111d87e1 or coingecko:bitcoin"
)
async def get_token_prices(token: str) -> Any:
    """Get a token's current price from DefiLlama."""
    url = f"{COIN_API_BASE}/prices/current/{token}"
    data = await make_request(url)
    if data is not None:
        return data
    return {"error": f"Harga untuk token '{token}' tidak ditemukan."}


@mcp.tool(
    description="Retrieve a list of liquidity pools from DeFi Llama, limited to the first 30 results"
)
async def get_pools() -> Any:
    """Get first 30 liquidity pools from DefiLlama."""
    url = f"{YIELDS_API_BASE}/pools"
    data = await make_request(url)
    if isinstance(data, dict) and isinstance(data.get("data"), list):
        return data["data"][:30]
    if isinstance(data, list):
        return data[:30]
    return {"error": "Gagal mengambil daftar liquidity pools."}


@mcp.tool(
    description="Get the latest 30 days of TVL/APY data for a specific liquidity pool by its ID"
)
async def get_pool_tvl(pool: str) -> Any:
    """Get a pool's latest 30 historical chart entries from DefiLlama."""
    url = f"{YIELDS_API_BASE}/chart/{pool}"
    data = await make_request(url)
    if isinstance(data, dict) and isinstance(data.get("data"), list):
        return data["data"][-30:]
    if isinstance(data, list):
        return data[-30:]
    return {"error": f"Data untuk pool '{pool}' tidak ditemukan."}


async def make_request(url: str) -> Any:
    """Make a request to the API with proper error handling."""
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "application/json",
    }
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, headers=headers, timeout=30.0)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"Error making request to {url}: {str(e)}")
            return None


if __name__ == "__main__":
    mcp.run(transport="streamable-http")
