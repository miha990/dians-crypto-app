# =============================================
# Crypto On-Chain Analysis Pipeline (REFACTORED)
# Patterns: Strategy, Template Method, Decorator
# LOGIC: UNCHANGED
# =============================================

import time
import requests
import pandas as pd
from concurrent.futures import ThreadPoolExecutor, as_completed
from threading import Lock
from abc import ABC, abstractmethod

# =========================
# CONFIG (UNCHANGED)
# =========================
CMC_API_KEY = "a15bd75d74c0430ea91fa5c158d4d007"
HEADERS_CMC = {"X-CMC_PRO_API_KEY": CMC_API_KEY}
WORKERS = 10
TIMEOUT = 20

RATE_LIMIT_LOCK = Lock()
LAST_REQUEST_TIME = 0
MIN_INTERVAL = 0.12

BINANCE_CACHE = {}
TVL_BY_SYMBOL = {}

GLOBAL_ONCHAIN = {}
GLOBAL_HASHRATE = None


# =========================
# Decorator (already existed – refactored)
# =========================
def rate_limited_request():
    global LAST_REQUEST_TIME
    with RATE_LIMIT_LOCK:
        now = time.time()
        wait = MIN_INTERVAL - (now - LAST_REQUEST_TIME)
        if wait > 0:
            time.sleep(wait)
        LAST_REQUEST_TIME = time.time()


# =========================
# HTTP helper (UNCHANGED LOGIC)
# =========================
def fetch_json(url, headers=None, params=None, retries=5, backoff=1.5):
    for attempt in range(retries):
        try:
            rate_limited_request()
            r = requests.get(url, headers=headers, params=params, timeout=TIMEOUT)
            if r.status_code in (429, 430):
                time.sleep(backoff ** attempt)
                continue
            r.raise_for_status()
            return r.json()
        except requests.exceptions.RequestException:
            time.sleep(backoff ** attempt)
    return None


# =========================
# DATA SOURCES (UNCHANGED)
# =========================
def get_top_coins(limit=200):
    url = "https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest"
    params = {"limit": limit, "convert": "USD"}
    data = fetch_json(url, headers=HEADERS_CMC, params=params)
    return data.get("data", []) if data else []


def load_binance_24h():
    url = "https://api.binance.com/api/v3/ticker/24hr"
    data = fetch_json(url)
    if not data:
        return
    for item in data:
        BINANCE_CACHE[item["symbol"]] = item


def load_defillama_tvl():
    url = "https://api.llama.fi/protocols"
    data = fetch_json(url)
    if not data:
        return
    for p in data:
        symbol = str(p.get("symbol", "")).upper()
        tvl = p.get("tvl") or 0
        if symbol:
            TVL_BY_SYMBOL[symbol] = TVL_BY_SYMBOL.get(symbol, 0) + tvl


def get_exchange_flows(symbol):
    pair = f"{symbol}USDT"
    data = BINANCE_CACHE.get(pair)
    if not data:
        return None
    return {"inflow_outflow_proxy": float(data.get("quoteVolume", 0))}


def get_blockchair_metrics(chain="bitcoin"):
    url = f"https://api.blockchair.com/{chain}/stats"
    data = fetch_json(url)
    if not data or "data" not in data:
        return {}
    d = data["data"]
    return {
        "active_addresses": d.get("active_addresses"),
        "tx_count_24h": d.get("transactions_24h"),
        "market_cap": d.get("market_cap_usd"),
        "realized_cap": d.get("realized_cap_usd")
    }


def get_hash_rate():
    url = "https://api.blockchain.info/charts/hash-rate"
    data = fetch_json(url, params={"timespan": "1days", "format": "json"})
    if not data or not data.get("values"):
        return None
    return data["values"][-1]["y"]


def calculate_nvt(market_cap, tx_volume):
    return market_cap / tx_volume if tx_volume else None


def calculate_mvrv(market_cap, realized_cap):
    return market_cap / realized_cap if realized_cap else None


# =====================================================
# STRATEGY PATTERN – Coin Processing
# =====================================================
class CoinProcessingStrategy(ABC):
    @abstractmethod
    def process(self, coin: dict) -> dict:
        pass


class DefaultCoinProcessor(CoinProcessingStrategy):
    # ЛОГИКАТА Е 100% ИСТА како process_coin()
    def process(self, coin: dict) -> dict:
        symbol = coin["symbol"]
        market_cap = coin["quote"]["USD"]["market_cap"]
        volume_24h = coin["quote"]["USD"]["volume_24h"]

        flows = get_exchange_flows(symbol)
        tvl = TVL_BY_SYMBOL.get(symbol)

        return {
            "Symbol": symbol,
            "Active_addresses": GLOBAL_ONCHAIN.get("active_addresses"),
            "Transactions_count": GLOBAL_ONCHAIN.get("tx_count_24h"),
            "Exchange_flow": flows["inflow_outflow_proxy"] if flows else None,
            "Hash_rate": GLOBAL_HASHRATE,
            "TVL": tvl,
            "Market_cap": market_cap,
            "Volume_24h": volume_24h,
            "NVT": calculate_nvt(market_cap, volume_24h),
            "MVRV": calculate_mvrv(market_cap, GLOBAL_ONCHAIN.get("realized_cap")),
        }


# =====================================================
# TEMPLATE METHOD – Pipeline
# =====================================================
class OnChainPipeline:

    def __init__(self, processor: CoinProcessingStrategy):
        self.processor = processor

    def load_globals(self):
        global GLOBAL_ONCHAIN, GLOBAL_HASHRATE
        GLOBAL_ONCHAIN = get_blockchair_metrics("bitcoin")
        GLOBAL_HASHRATE = get_hash_rate()

    def load_sources(self):
        load_binance_24h()
        load_defillama_tvl()

    def fetch_coins(self):
        return get_top_coins()

    def process_coins(self, coins):
        results = []
        with ThreadPoolExecutor(max_workers=WORKERS) as executor:
            futures = [executor.submit(self.processor.process, c) for c in coins]
            for f in as_completed(futures):
                results.append(f.result())
        return results

    def save(self, results):
        df = pd.DataFrame(results)
        df.to_csv("on_chain_analysis_strat_micro.csv", index=False)
        print("Saved on_chain_analysis_strat_micro.csv")

    # TEMPLATE METHOD
    def run(self):
        self.load_globals()
        self.load_sources()
        coins = self.fetch_coins()
        results = self.process_coins(coins)
        self.save(results)


# =========================
# ENTRY POINT
# =========================
if __name__ == "__main__":
    pipeline = OnChainPipeline(DefaultCoinProcessor())
    pipeline.run()
