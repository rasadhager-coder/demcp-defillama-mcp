const DEFI_API_BASE = "https://api.llama.fi";
const COIN_API_BASE = "https://coins.llama.fi";
const YIELDS_API_BASE = "https://yields.llama.fi";
const STABLE_API_BASE = "https://stablecoins.llama.fi";
const DEXSCREENER_API_BASE = "https://api.dexscreener.com";
const USER_AGENT = "DEFI-MCP/2.0";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Authorization",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
};

const TOOLS = [
  {
    name: "get_protocols",
    description:
      "Retrieve top DeFi protocols sorted by TVL from DefiLlama with optional filtering (category, chain, exclude_cex, limit)",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Number of results (default 20, max 50)",
        },
        category: {
          type: "string",
          description: 'Optional category filter, e.g. "Lending", "Dexs", "Liquid Staking"',
        },
        chain: {
          type: "string",
          description: 'Optional chain filter, e.g. "Ethereum", "Solana", "Hyperliquid"',
        },
        exclude_cex: {
          type: "boolean",
          description: "If true, exclude centralized exchanges (CEX)",
        },
      },
    },
  },
  {
    name: "get_protocol_tvl",
    description:
      "Get current Total Value Locked (TVL) breakdown by chain and mcap for a specific DeFi protocol",
    inputSchema: {
      type: "object",
      properties: {
        protocol: {
          type: "string",
          description: 'Protocol slug, e.g. "aave-v3", "lido", or "hyperliquid-bridge"',
        },
      },
      required: ["protocol"],
    },
  },
  {
    name: "get_chains",
    description: "Retrieve global ranking of blockchains sorted by TVL from DefiLlama",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Number of chains to return (default 25, max 60)",
        },
      },
    },
  },
  {
    name: "get_chain_tvl",
    description:
      "Retrieve latest historical Total Value Locked (TVL) entries for a specific blockchain",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: 'Chain name, e.g. "Bitcoin", "Ethereum", "Solana", "Hyperliquid"',
        },
        days: {
          type: "number",
          description: "Latest entries to return (default 30, max 90)",
        },
      },
      required: ["chain"],
    },
  },
  {
    name: "get_stablecoins",
    description:
      "Retrieve stablecoin liquidity data (coins or chains view) with circulating USD and 1d/7d changes",
    inputSchema: {
      type: "object",
      properties: {
        view: {
          type: "string",
          enum: ["coins", "chains"],
          description: '"coins" for top stablecoins (default), "chains" for stablecoin liquidity per chain',
        },
        limit: {
          type: "number",
          description: "Number of results (default 20, max 40)",
        },
      },
    },
  },
  {
    name: "get_dex_volume",
    description:
      "Retrieve DEX spot trading volume rankings globally, per chain, or summary for one DEX protocol",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: 'Optional chain name, e.g. "Solana", "Ethereum", "Arbitrum", "Base"',
        },
        protocol: {
          type: "string",
          description: 'Optional single DEX slug, e.g. "uniswap", "raydium", "hyperliquid"',
        },
        sort_by: {
          type: "string",
          enum: ["total24h", "total7d", "total30d"],
          description: "Sort field for rankings (default total24h)",
        },
        limit: {
          type: "number",
          description: "Number of DEXs to return (default 20, max 40)",
        },
      },
    },
  },
  {
    name: "get_fees_revenue",
    description:
      "Retrieve protocol fees or revenue rankings globally, per chain, or summary for one protocol",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: 'Optional chain name, e.g. "Ethereum", "Solana"',
        },
        protocol: {
          type: "string",
          description: 'Optional single protocol slug, e.g. "aave", "hyperliquid", "raydium"',
        },
        data_type: {
          type: "string",
          enum: ["dailyFees", "dailyRevenue"],
          description: "Metric type (default dailyFees)",
        },
        sort_by: {
          type: "string",
          enum: ["total24h", "total7d", "total30d"],
          description: "Sort field for rankings (default total24h)",
        },
        limit: {
          type: "number",
          description: "Number of protocols to return (default 20, max 40)",
        },
      },
    },
  },
  {
    name: "get_token_prices",
    description:
      "Get current price for one or more tokens via DefiLlama coins API (comma-separated)",
    inputSchema: {
      type: "object",
      properties: {
        token: {
          type: "string",
          description:
            'Format chain:address or coingecko:id, e.g. "coingecko:bitcoin,coingecko:near"',
        },
      },
      required: ["token"],
    },
  },
  {
    name: "get_token_price_history",
    description:
      "Get historical token price series via DefiLlama coins chart API",
    inputSchema: {
      type: "object",
      properties: {
        token: {
          type: "string",
          description: 'Format chain:address or coingecko:id, e.g. "coingecko:bitcoin"',
        },
        period: {
          type: "string",
          enum: ["1h", "4h", "1d", "1w"],
          description: "Candle interval (default 1d)",
        },
        span: {
          type: "number",
          description: "Number of data points (default 30, max 90)",
        },
      },
      required: ["token"],
    },
  },
  {
    name: "get_pools",
    description:
      "Retrieve top liquidity/yield pools from DefiLlama Yields with optional filters",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: 'Optional chain filter, e.g. "Ethereum", "Base", "Hyperliquid L1"',
        },
        project: {
          type: "string",
          description: 'Optional project filter, e.g. "aave-v3", "lido", "pendle"',
        },
        symbol: {
          type: "string",
          description: 'Optional substring filter on pool symbol, e.g. "USDC", "HYPE", "ETH"',
        },
        min_tvl: {
          type: "number",
          description: "Minimum TVL in USD (defaults to 100000 when sorting by apy)",
        },
        sort_by: {
          type: "string",
          enum: ["tvl", "apy"],
          description: "Sort order (default tvl)",
        },
        limit: {
          type: "number",
          description: "Number of pools to return (default 20, max 30)",
        },
      },
    },
  },
  {
    name: "get_pool_tvl",
    description:
      "Get latest historical TVL/APY entries for a specific liquidity pool ID",
    inputSchema: {
      type: "object",
      properties: {
        pool: {
          type: "string",
          description: "DefiLlama pool UUID",
        },
        days: {
          type: "number",
          description: "Latest entries to return (default 30, max 90)",
        },
      },
      required: ["pool"],
    },
  },
  {
    name: "search_dex_pairs",
    description:
      "Search live on-chain DEX pairs via DexScreener (returns price, FDV, marketCap, liquidity, volume, priceChange, buy/sell txns, url)",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: 'Token symbol, name, pair, or contract address, e.g. "HYPE", "NEAR", "SOL USDC"',
        },
        chain: {
          type: "string",
          description: 'Optional chainId filter, e.g. "solana", "ethereum", "base", "arbitrum", "bsc", "hyperliquid"',
        },
        sort_by: {
          type: "string",
          enum: ["liquidity", "volume24h"],
          description: "Sort pairs by liquidity or 24h volume (default liquidity)",
        },
        limit: {
          type: "number",
          description: "Max pairs to return (default 10, max 20)",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "get_dex_token_pairs",
    description:
      "Get live DEX pools/pairs for one or more token contract addresses via DexScreener (comma-separated, up to 30)",
    inputSchema: {
      type: "object",
      properties: {
        token_address: {
          type: "string",
          description: "Token contract address(es), comma-separated",
        },
        chain: {
          type: "string",
          description: "Optional chainId filter",
        },
        limit: {
          type: "number",
          description: "Max pairs to return (default 10, max 20)",
        },
      },
      required: ["token_address"],
    },
  },
  {
    name: "get_dex_pair",
    description: "Get detailed live stats for one specific DEX pair via DexScreener",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: 'DexScreener chainId, e.g. "solana", "ethereum", "base", "arbitrum", "bsc"',
        },
        pair_address: {
          type: "string",
          description: "DEX pair/pool contract address",
        },
      },
      required: ["chain", "pair_address"],
    },
  },
];

function clampInt(value, fallback, max, min = 1) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function pctChange(current, previous) {
  const cur = Number(current);
  const prev = Number(previous);
  if (!Number.isFinite(cur) || !Number.isFinite(prev) || prev <= 0) return null;
  return Number((((cur - prev) / prev) * 100).toFixed(2));
}

function encodeTokenList(raw) {
  return String(raw || "")
    .split(",")
    .map((t) => encodeURIComponent(t.trim()).replace(/%3A/gi, ":"))
    .filter(Boolean)
    .join(",");
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

async function fetchJson(url, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
    });
    if (!res.ok) {
      const text = (await res.text().catch(() => "")).slice(0, 120);
      throw new Error(`HTTP ${res.status} dari ${url}${text ? ` (${text})` : ""}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function trimDexPair(p) {
  return {
    chainId: p.chainId ?? null,
    dexId: p.dexId ?? null,
    pairAddress: p.pairAddress ?? null,
    baseToken: p.baseToken
      ? {
          symbol: p.baseToken.symbol,
          name: p.baseToken.name,
          address: p.baseToken.address,
        }
      : null,
    quoteToken: p.quoteToken ? { symbol: p.quoteToken.symbol } : null,
    priceUsd: p.priceUsd ?? null,
    fdv: p.fdv ?? null,
    marketCap: p.marketCap ?? null,
    liquidityUsd: p.liquidity?.usd ?? null,
    volume: p.volume ?? {},
    priceChange: p.priceChange ?? {},
    txns24h: p.txns?.h24 ?? null,
    txns1h: p.txns?.h1 ?? null,
    pairCreatedAt: p.pairCreatedAt
      ? new Date(p.pairCreatedAt).toISOString()
      : null,
    url: p.url ?? null,
  };
}

function formatDexPairsResponse(rawPairs, args = {}) {
  let pairs = Array.isArray(rawPairs) ? rawPairs : [];
  if (args.chain) {
    const target = String(args.chain).toLowerCase().trim();
    pairs = pairs.filter((p) => String(p.chainId || "").toLowerCase() === target);
  }
  const sortKey = args.sort_by === "volume24h" ? "volume24h" : "liquidity";
  const limit = clampInt(args.limit, 10, 20);
  pairs = pairs
    .slice()
    .sort((a, b) => {
      if (sortKey === "volume24h") {
        return (b.volume?.h24 || 0) - (a.volume?.h24 || 0);
      }
      return (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0);
    })
    .slice(0, limit)
    .map(trimDexPair);

  return { count: pairs.length, pairs };
}

function trimOverviewProtocol(p) {
  return {
    name: p.displayName || p.name,
    slug: p.slug || p.module || null,
    category: p.category || null,
    chains: Array.isArray(p.chains) ? p.chains.slice(0, 6) : [],
    total24h: p.total24h ?? null,
    total7d: p.total7d ?? null,
    total30d: p.total30d ?? null,
    change_1d: p.change_1d ?? null,
    change_7d: p.change_7d ?? null,
    change_1m: p.change_1m ?? null,
  };
}

async function handleOverviewOrSummary(baseKind, args = {}) {
  const allowedSort = new Set(["total24h", "total7d", "total30d"]);
  const sortBy = allowedSort.has(args.sort_by) ? args.sort_by : "total24h";
  const limit = clampInt(args.limit, 20, 40);
  const dataType =
    baseKind === "fees"
      ? args.data_type === "dailyRevenue"
        ? "dailyRevenue"
        : "dailyFees"
      : "dailyVolume";

  if (args.protocol) {
    const slug = encodeURIComponent(
      String(args.protocol).toLowerCase().trim()
    );
    const url = `${DEFI_API_BASE}/summary/${baseKind}/${slug}?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true&dataType=${dataType}`;
    const d = await fetchJson(url);
    return {
      scope: "protocol",
      dataType,
      ...trimOverviewProtocol(d),
      total48hto24h: d.total48hto24h ?? null,
    };
  }

  const chainPath = args.chain
    ? `/${encodeURIComponent(String(args.chain).trim())}`
    : "";
  const url = `${DEFI_API_BASE}/overview/${baseKind}${chainPath}?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true&dataType=${dataType}`;
  const d = await fetchJson(url);
  const protocols = Array.isArray(d.protocols) ? d.protocols : [];

  return {
    scope: args.chain ? String(args.chain).trim() : "all",
    dataType,
    total24h: d.total24h ?? null,
    total7d: d.total7d ?? null,
    total30d: d.total30d ?? null,
    change_1d: d.change_1d ?? null,
    change_7d: d.change_7d ?? null,
    change_1m: d.change_1m ?? null,
    top_protocols: protocols
      .slice()
      .sort((a, b) => (b[sortBy] || 0) - (a[sortBy] || 0))
      .slice(0, limit)
      .map(trimOverviewProtocol),
  };
}

async function callTool(name, args = {}) {
  switch (name) {
    case "get_protocols": {
      const data = await fetchJson(`${DEFI_API_BASE}/protocols`);
      if (!Array.isArray(data)) throw new Error("Format respons tidak sesuai");
      let rows = data;
      if (args.exclude_cex) {
        rows = rows.filter((p) => String(p.category || "").toUpperCase() !== "CEX");
      }
      if (args.category) {
        const cat = String(args.category).toLowerCase().trim();
        rows = rows.filter((p) =>
          String(p.category || "").toLowerCase().includes(cat)
        );
      }
      if (args.chain) {
        const ch = String(args.chain).toLowerCase().trim();
        rows = rows.filter(
          (p) =>
            Array.isArray(p.chains) &&
            p.chains.some((c) => String(c).toLowerCase() === ch)
        );
      }
      const limit = clampInt(args.limit, 20, 50);
      return rows
        .slice()
        .sort((a, b) => (b.tvl || 0) - (a.tvl || 0))
        .slice(0, limit)
        .map((p) => ({
          name: p.name,
          slug: p.slug,
          symbol: p.symbol ?? null,
          category: p.category,
          tvl: p.tvl,
          mcap: p.mcap ?? null,
          tvl_to_mcap:
            p.mcap && p.mcap > 0 ? Number((p.tvl / p.mcap).toFixed(2)) : null,
          change_1d: p.change_1d ?? null,
          change_7d: p.change_7d ?? null,
          chains: Array.isArray(p.chains) ? p.chains.slice(0, 8) : [],
        }));
    }

    case "get_protocol_tvl": {
      const slug = encodeURIComponent(
        String(args.protocol || "").toLowerCase().trim()
      );
      if (!slug) throw new Error("Parameter 'protocol' wajib diisi");
      const data = await fetchJson(`${DEFI_API_BASE}/protocol/${slug}`);
      return {
        name: data.name,
        symbol: data.symbol ?? null,
        category: data.category ?? null,
        mcap: data.mcap ?? null,
        chains: Array.isArray(data.chains) ? data.chains : [],
        currentChainTvls: data.currentChainTvls || {},
      };
    }

    case "get_chains": {
      const data = await fetchJson(`${DEFI_API_BASE}/v2/chains`);
      if (!Array.isArray(data)) throw new Error("Format respons chain tidak sesuai");
      const limit = clampInt(args.limit, 25, 60);
      return data
        .slice()
        .sort((a, b) => (b.tvl || 0) - (a.tvl || 0))
        .slice(0, limit)
        .map((c) => ({
          name: c.name,
          tokenSymbol: c.tokenSymbol ?? null,
          tvl: c.tvl ?? 0,
          gecko_id: c.gecko_id ?? null,
        }));
    }

    case "get_chain_tvl": {
      const chain = encodeURIComponent(String(args.chain || "").trim());
      if (!chain) throw new Error("Parameter 'chain' wajib diisi");
      const days = clampInt(args.days, 30, 90);
      const data = await fetchJson(
        `${DEFI_API_BASE}/v2/historicalChainTvl/${chain}`
      );
      if (!Array.isArray(data)) throw new Error("Data chain tidak ditemukan");
      return data.slice(-days);
    }

    case "get_stablecoins": {
      const view = args.view === "chains" ? "chains" : "coins";
      const limit = clampInt(args.limit, 20, 40);

      if (view === "chains") {
        const raw = await fetchJson(`${STABLE_API_BASE}/stablecoinchains`);
        const rows = Array.isArray(raw) ? raw : [];
        const totalUsd = rows.reduce(
          (acc, c) => acc + (c.totalCirculatingUSD?.peggedUSD || 0),
          0
        );
        return {
          view: "chains",
          totalCirculatingUsd: totalUsd,
          chains: rows
            .slice()
            .sort(
              (a, b) =>
                (b.totalCirculatingUSD?.peggedUSD || 0) -
                (a.totalCirculatingUSD?.peggedUSD || 0)
            )
            .slice(0, limit)
            .map((c) => ({
              name: c.name,
              tokenSymbol: c.tokenSymbol ?? null,
              circulatingUsd: c.totalCirculatingUSD?.peggedUSD || 0,
            })),
        };
      }

      const raw = await fetchJson(
        `${STABLE_API_BASE}/stablecoins?includePrices=true`
      );
      const assets = Array.isArray(raw?.peggedAssets) ? raw.peggedAssets : [];
      const totalUsd = assets.reduce(
        (acc, a) => acc + (a.circulating?.peggedUSD || 0),
        0
      );
      return {
        view: "coins",
        totalCirculatingUsd: totalUsd,
        coins: assets
          .slice()
          .sort(
            (a, b) =>
              (b.circulating?.peggedUSD || 0) - (a.circulating?.peggedUSD || 0)
          )
          .slice(0, limit)
          .map((a) => {
            const cur = a.circulating?.peggedUSD || 0;
            return {
              name: a.name,
              symbol: a.symbol,
              pegType: a.pegType ?? null,
              pegMechanism: a.pegMechanism ?? null,
              price: a.price ?? null,
              circulatingUsd: cur,
              change_1d_pct: pctChange(cur, a.circulatingPrevDay?.peggedUSD),
              change_7d_pct: pctChange(cur, a.circulatingPrevWeek?.peggedUSD),
            };
          }),
      };
    }

    case "get_dex_volume":
      return handleOverviewOrSummary("dexs", args);

    case "get_fees_revenue":
      return handleOverviewOrSummary("fees", args);

    case "get_token_prices": {
      const tokens = encodeTokenList(args.token);
      if (!tokens) throw new Error("Parameter 'token' wajib diisi");
      return fetchJson(`${COIN_API_BASE}/prices/current/${tokens}`);
    }

    case "get_token_price_history": {
      const tokens = encodeTokenList(args.token);
      if (!tokens) throw new Error("Parameter 'token' wajib diisi");
      const periodMap = { "1h": 3600, "4h": 14400, "1d": 86400, "1w": 604800 };
      const period = periodMap[args.period] ? args.period : "1d";
      const span = clampInt(args.span, 30, 90);
      const start = Math.floor(Date.now() / 1000) - span * periodMap[period];
      const url = `${COIN_API_BASE}/chart/${tokens}?start=${start}&span=${span}&period=${period}`;
      return fetchJson(url);
    }

    case "get_pools": {
      const raw = await fetchJson(`${YIELDS_API_BASE}/pools`);
      let pools = Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw)
        ? raw
        : [];
      if (args.chain) {
        const target = String(args.chain).toLowerCase().trim();
        pools = pools.filter((p) => String(p.chain || "").toLowerCase() === target);
      }
      if (args.project) {
        const target = String(args.project).toLowerCase().trim();
        pools = pools.filter((p) =>
          String(p.project || "").toLowerCase().includes(target)
        );
      }
      if (args.symbol) {
        const target = String(args.symbol).toLowerCase().trim();
        pools = pools.filter((p) =>
          String(p.symbol || "").toLowerCase().includes(target)
        );
      }
      const sortBy = args.sort_by === "apy" ? "apy" : "tvl";
      const minTvl =
        args.min_tvl !== undefined && Number.isFinite(Number(args.min_tvl))
          ? Number(args.min_tvl)
          : sortBy === "apy"
          ? 100000
          : 0;
      if (minTvl > 0) {
        pools = pools.filter((p) => (p.tvlUsd || 0) >= minTvl);
      }
      const limit = clampInt(args.limit, 20, 30);
      return pools
        .slice()
        .sort((a, b) =>
          sortBy === "apy"
            ? (b.apy || 0) - (a.apy || 0)
            : (b.tvlUsd || 0) - (a.tvlUsd || 0)
        )
        .slice(0, limit)
        .map((p) => ({
          pool: p.pool,
          chain: p.chain,
          project: p.project,
          symbol: p.symbol,
          tvlUsd: p.tvlUsd,
          apy: p.apy,
          apyBase: p.apyBase ?? null,
          apyReward: p.apyReward ?? null,
          stablecoin: p.stablecoin ?? null,
          ilRisk: p.ilRisk ?? null,
        }));
    }

    case "get_pool_tvl": {
      const pool = encodeURIComponent(String(args.pool || "").trim());
      if (!pool) throw new Error("Parameter 'pool' wajib diisi");
      const days = clampInt(args.days, 30, 90);
      const raw = await fetchJson(`${YIELDS_API_BASE}/chart/${pool}`);
      const rows = Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw)
        ? raw
        : [];
      return rows.slice(-days);
    }

    case "search_dex_pairs": {
      const query = String(args.query || "").trim();
      if (!query) throw new Error("Parameter 'query' wajib diisi");
      const data = await fetchJson(
        `${DEXSCREENER_API_BASE}/latest/dex/search?q=${encodeURIComponent(query)}`
      );
      return formatDexPairsResponse(data?.pairs, args);
    }

    case "get_dex_token_pairs": {
      const rawAddr = String(args.token_address || "")
        .split(",")
        .map((s) => encodeURIComponent(s.trim()))
        .filter(Boolean)
        .slice(0, 30)
        .join(",");
      if (!rawAddr) throw new Error("Parameter 'token_address' wajib diisi");
      const data = await fetchJson(
        `${DEXSCREENER_API_BASE}/latest/dex/tokens/${rawAddr}`
      );
      return formatDexPairsResponse(data?.pairs, args);
    }

    case "get_dex_pair": {
      const chain = encodeURIComponent(String(args.chain || "").toLowerCase().trim());
      const pairAddress = encodeURIComponent(String(args.pair_address || "").trim());
      if (!chain || !pairAddress) {
        throw new Error("Parameter 'chain' dan 'pair_address' wajib diisi");
      }
      const data = await fetchJson(
        `${DEXSCREENER_API_BASE}/latest/dex/pairs/${chain}/${pairAddress}`
      );
      const pair = data?.pair || (Array.isArray(data?.pairs) ? data.pairs[0] : null);
      if (!pair) throw new Error("Pair tidak ditemukan di DexScreener");
      return trimDexPair(pair);
    }

    default:
      throw new Error(`Tool '${name}' tidak dikenal`);
  }
}

async function handleMessage(msg) {
  if (
    !msg ||
    typeof msg !== "object" ||
    msg.jsonrpc !== "2.0" ||
    typeof msg.method !== "string"
  ) {
    return {
      jsonrpc: "2.0",
      id: msg && "id" in msg ? msg.id : null,
      error: { code: -32600, message: "Invalid Request" },
    };
  }

  if (!("id" in msg)) {
    return null;
  }

  switch (msg.method) {
    case "initialize":
      return {
        jsonrpc: "2.0",
        id: msg.id,
        result: {
          protocolVersion: msg.params?.protocolVersion || "2025-03-26",
          capabilities: { tools: {} },
          serverInfo: { name: "defillama-mcp", version: "2.0.0" },
        },
      };

    case "ping":
      return { jsonrpc: "2.0", id: msg.id, result: {} };

    case "tools/list":
      return { jsonrpc: "2.0", id: msg.id, result: { tools: TOOLS } };

    case "tools/call": {
      try {
        const result = await callTool(msg.params?.name, msg.params?.arguments);
        return {
          jsonrpc: "2.0",
          id: msg.id,
          result: {
            content: [{ type: "text", text: JSON.stringify(result) }],
          },
        };
      } catch (err) {
        return {
          jsonrpc: "2.0",
          id: msg.id,
          result: {
            content: [{ type: "text", text: `Error: ${err.message}` }],
            isError: true,
          },
        };
      }
    }

    default:
      return {
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32601, message: `Method not found: ${msg.method}` },
      };
  }
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (path === "/" && request.method === "GET") {
      return jsonResponse({
        status: "ok",
        server: "defillama-mcp",
        version: "2.0.0",
        mcp_endpoint: "/mcp",
        tools_count: TOOLS.length,
        tools: TOOLS.map((t) => t.name),
      });
    }

    if (path === "/mcp") {
      if (request.method === "GET") {
        return jsonResponse(
          { error: "Use POST for MCP Streamable HTTP" },
          405,
          { Allow: "POST, DELETE, OPTIONS" }
        );
      }

      if (request.method === "DELETE") {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }

      if (request.method === "POST") {
        let payload;
        try {
          payload = await request.json();
        } catch {
          return jsonResponse(
            {
              jsonrpc: "2.0",
              id: null,
              error: { code: -32700, message: "Parse error" },
            },
            400
          );
        }

        if (Array.isArray(payload)) {
          if (payload.length === 0) {
            return jsonResponse(
              {
                jsonrpc: "2.0",
                id: null,
                error: { code: -32600, message: "Invalid Request" },
              },
              400
            );
          }
          const responses = [];
          for (const item of payload) {
            const out = await handleMessage(item);
            if (out !== null) responses.push(out);
          }
          if (responses.length === 0) {
            return new Response(null, { status: 202, headers: CORS_HEADERS });
          }
          return jsonResponse(responses);
        }

        const out = await handleMessage(payload);
        if (out === null) {
          return new Response(null, { status: 202, headers: CORS_HEADERS });
        }
        return jsonResponse(out);
      }
    }

    return jsonResponse({ error: "Not found" }, 404);
  },
};
