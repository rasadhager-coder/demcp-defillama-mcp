const DEFI_API_BASE = "https://api.llama.fi";
const COIN_API_BASE = "https://coins.llama.fi";
const YIELDS_API_BASE = "https://yields.llama.fi";
const USER_AGENT = "DEFI-MCP/1.0";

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
      "Retrieve the top 20 DeFi protocols sorted by TVL from DefiLlama",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_protocol_tvl",
    description:
      "Get current Total Value Locked (TVL) breakdown by chain for a specific DeFi protocol",
    inputSchema: {
      type: "object",
      properties: {
        protocol: {
          type: "string",
          description: 'Protocol slug, e.g. "aave" or "uniswap"',
        },
      },
      required: ["protocol"],
    },
  },
  {
    name: "get_chain_tvl",
    description:
      "Retrieve the latest 30 historical Total Value Locked (TVL) entries for a blockchain",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: 'Chain name, e.g. "Bitcoin", "Ethereum", or "Solana"',
        },
      },
      required: ["chain"],
    },
  },
  {
    name: "get_token_prices",
    description:
      "Get current price for one or more tokens via DefiLlama coins API",
    inputSchema: {
      type: "object",
      properties: {
        token: {
          type: "string",
          description:
            'Format chain:address or coingecko:id, e.g. "coingecko:bitcoin" or "ethereum:0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2"',
        },
      },
      required: ["token"],
    },
  },
  {
    name: "get_pools",
    description:
      "Retrieve top 20 liquidity pools sorted by TVL from DefiLlama Yields (optionally filtered by chain)",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: 'Optional chain filter, e.g. "Ethereum" or "Arbitrum"',
        },
      },
    },
  },
  {
    name: "get_pool_tvl",
    description:
      "Get the latest 30 historical TVL/APY entries for a specific liquidity pool ID",
    inputSchema: {
      type: "object",
      properties: {
        pool: {
          type: "string",
          description: "DefiLlama pool UUID",
        },
      },
      required: ["pool"],
    },
  },
];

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

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} dari ${url}`);
  }
  return res.json();
}

async function callTool(name, args = {}) {
  switch (name) {
    case "get_protocols": {
      const data = await fetchJson(`${DEFI_API_BASE}/protocols`);
      if (!Array.isArray(data)) throw new Error("Format respons tidak sesuai");
      return data
        .slice()
        .sort((a, b) => (b.tvl || 0) - (a.tvl || 0))
        .slice(0, 20)
        .map((p) => ({
          name: p.name,
          slug: p.slug,
          category: p.category,
          tvl: p.tvl,
          change_1d: p.change_1d,
          change_7d: p.change_7d,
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
        symbol: data.symbol,
        category: data.category,
        currentChainTvls: data.currentChainTvls || {},
      };
    }

    case "get_chain_tvl": {
      const chain = encodeURIComponent(String(args.chain || "").trim());
      if (!chain) throw new Error("Parameter 'chain' wajib diisi");
      const data = await fetchJson(
        `${DEFI_API_BASE}/v2/historicalChainTvl/${chain}`
      );
      if (!Array.isArray(data)) throw new Error("Data chain tidak ditemukan");
      return data.slice(-30);
    }

    case "get_token_prices": {
      const tokens = String(args.token || "")
        .split(",")
        .map((t) => encodeURIComponent(t.trim()).replace(/%3A/gi, ":"))
        .filter(Boolean)
        .join(",");
      if (!tokens) throw new Error("Parameter 'token' wajib diisi");
      return fetchJson(`${COIN_API_BASE}/prices/current/${tokens}`);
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
      return pools
        .slice()
        .sort((a, b) => (b.tvlUsd || 0) - (a.tvlUsd || 0))
        .slice(0, 20)
        .map((p) => ({
          pool: p.pool,
          chain: p.chain,
          project: p.project,
          symbol: p.symbol,
          tvlUsd: p.tvlUsd,
          apy: p.apy,
        }));
    }

    case "get_pool_tvl": {
      const pool = encodeURIComponent(String(args.pool || "").trim());
      if (!pool) throw new Error("Parameter 'pool' wajib diisi");
      const raw = await fetchJson(`${YIELDS_API_BASE}/chart/${pool}`);
      const rows = Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw)
        ? raw
        : [];
      return rows.slice(-30);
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

  // Notifications tidak punya field id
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
          serverInfo: { name: "defillama-mcp", version: "1.0.0" },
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
        mcp_endpoint: "/mcp",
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
