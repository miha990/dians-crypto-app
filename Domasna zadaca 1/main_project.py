import requests
import csv
import os
import random
from datetime import datetime, timedelta, timezone
from concurrent.futures import ThreadPoolExecutor, as_completed
import threading
import time

CMC_API_KEY = "a15bd75d74c0430ea91fa5c158d4d007"
OUTPUT_CSV = "top_1000_crypto_binance_data_finall.csv"

TOP_N = 1000
MAX_WORKERS = 10
MIN_24H_VOLUME = 100000

csv_lock = threading.Lock()
unique_lock = threading.Lock()

def now_ts(): return datetime.now(timezone.utc)
def format_dt(dt): return dt.strftime("%Y-%m-%d %H:%M:%S %Z")
def timer_log(name, start_time, end_time=None):
    if end_time is None:
        print(f"[{format_dt(now_ts())}] START {name}")
    else:
        elapsed = end_time - start_time
        print(f"[{format_dt(now_ts())}] END {name} — duration: {elapsed.total_seconds():.2f}s")

def ten_years_ago():
    return now_ts() - timedelta(days=3652)

def safe_get(url, params=None, headers=None, timeout=30, max_retries=6):
    for i in range(max_retries):
        try:
            r = requests.get(url, params=params, headers=headers, timeout=timeout)
        except Exception:
            sleep_t = min(2 ** i + random.random(), 30)
            time.sleep(sleep_t)
            continue
        if r.status_code == 429:
            sleep_t = min((2 ** i) + random.random() * 2, 60)
            print(f"[safe_get] 429 on {url} — sleeping {sleep_t:.1f}s (retry {i})")
            time.sleep(sleep_t)
            continue
        if r.status_code >= 500:
            time.sleep(min(1 + i, 30))
            continue
        return r
    return None

def filter1_get_top_cmc(top_n=TOP_N, min_24h_volume=MIN_24H_VOLUME):
    name = "Filter 1 - CoinMarketCap: get top"
    t0 = now_ts(); timer_log(name, t0)
    headers = {"X-CMC_PRO_API_KEY": CMC_API_KEY}
    url = "https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest"
    results = []
    start = 1
    per_request = 100

    while len(results) < top_n:
        params = {"start": start, "limit": per_request, "convert": "USD"}
        for attempt in range(3):
            try:
                resp = safe_get(url, params=params, headers=headers, timeout=30)
                if resp is None:
                    raise RuntimeError("CMC request failed after retries")
                resp.raise_for_status()
                data = resp.json()
                batch = data.get("data", [])
                if not batch:
                    break
                for item in batch:
                    usd = item.get("quote", {}).get("USD", {})
                    market_cap = usd.get("market_cap") or 0
                    vol_24h = usd.get("volume_24h") or usd.get("volume") or 0
                    if item.get("is_active", 1) == 0 or not market_cap:
                        continue
                    if vol_24h < min_24h_volume:
                        continue
                    results.append({
                        "cmc_id": item["id"],
                        "symbol": item["symbol"],
                        "name": item["name"],
                        "rank": item["cmc_rank"],
                        "market_cap": market_cap
                    })
                start += per_request
                break
            except Exception as e:
                if attempt == 2:
                    print(f"CMC request failed (start={start}): {e}")
                    return results[:top_n]
                time.sleep(1.5 ** attempt)
        time.sleep(0.2)

    timer_log(name, t0, now_ts())
    return results[:top_n]

def filter2_last_date(cmc_list, existing_data_file=OUTPUT_CSV):
    last_dates = {}
    try:
        with open(existing_data_file, "r", encoding="utf-8") as fh:
            reader = csv.DictReader(fh)
            for row in reader:
                sym = row.get("Symbol")
                if not sym:
                    continue
                try:
                    date = datetime.strptime(row["Date"], "%Y-%m-%d").replace(tzinfo=timezone.utc)
                except Exception:
                    continue
                if sym not in last_dates or date > last_dates[sym]:
                    last_dates[sym] = date
    except FileNotFoundError:
        pass

    default_start = ten_years_ago()
    result = []
    for coin in cmc_list:
        sym = coin["symbol"]
        last_date = last_dates.get(sym, default_start)
        if last_date < default_start:
            last_date = default_start
        result.append((coin, last_date))
    return result

_exchange_info_cache = None
_exchange_info_lock = threading.Lock()

def load_binance_markets():
    global _exchange_info_cache
    with _exchange_info_lock:
        if _exchange_info_cache is not None:
            return _exchange_info_cache
        url = "https://api.binance.com/api/v3/exchangeInfo"
        resp = safe_get(url, timeout=10)
        if resp is None:
            _exchange_info_cache = []
        else:
            try:
                data = resp.json()
                _exchange_info_cache = data.get("symbols", [])
            except Exception:
                _exchange_info_cache = []
        return _exchange_info_cache

def find_binance_pair(symbol):
    symbol = symbol.upper()
    markets = load_binance_markets()
    if not markets:
        return None
    candidates = [f"{symbol}USDT", f"{symbol}BUSD", f"{symbol}USDC"]
    for m in markets:
        if m.get("symbol") in candidates and m.get("status") == "TRADING":
            return m.get("symbol")
    for m in markets:
        if m.get("baseAsset") == symbol and m.get("status") == "TRADING":
            return m.get("symbol")
    return None

def fetch_binance_klines_full(symbol, start_ts, end_ts, interval="1d"):
    all_klines = []
    start_ms = int(start_ts.timestamp() * 1000)
    end_ms = int(end_ts.timestamp() * 1000)
    limit = 1000
    interval_ms = 24 * 60 * 60 * 1000
    while start_ms < end_ms:
        url = "https://api.binance.com/api/v3/klines"
        params = {"symbol": symbol, "interval": interval, "startTime": start_ms, "endTime": end_ms, "limit": limit}
        resp = safe_get(url, params=params, timeout=30)
        if resp is None:
            break
        try:
            data = resp.json()
        except Exception:
            break
        if not data:
            break
        all_klines.extend(data)
        try:
            last_ts = data[-1][0]
            start_ms = last_ts + interval_ms
        except Exception:
            break
        time.sleep(0.05)
    return all_klines

def fetch_binance_24h(symbol):
    try:
        url = f"https://api.binance.com/api/v3/ticker/24hr"
        resp = safe_get(url, params={"symbol": symbol}, timeout=15)
        if resp is None:
            return {}
        return resp.json()
    except:
        return {}

def fetch_binance_price(symbol):
    try:
        url = f"https://api.binance.com/api/v3/ticker/price"
        resp = safe_get(url, params={"symbol": symbol}, timeout=15)
        if resp is None:
            return None
        return resp.json().get("price")
    except:
        return None

def init_csv(path, header):
    file_empty = (not os.path.exists(path)) or os.path.getsize(path) == 0
    if file_empty:
        with open(path, "a", newline="", encoding="utf-8") as fh:
            writer = csv.DictWriter(fh, fieldnames=header)
            writer.writeheader()

def filter3_fill_missing(cmc_with_dates):
    header = ["Coin_ID","Symbol","Date","Open","High","Low","Close","Volume",
              "Price_24h","Change_24h","Volume_24h","High_24h","Low_24h"]

    existing_unique = set()
    try:
        with open(OUTPUT_CSV, "r", encoding="utf-8") as rf:
            rdr = csv.DictReader(rf)
            for r in rdr:
                try:
                    existing_unique.add((r["Symbol"], r["Date"]))
                except KeyError:
                    continue
    except FileNotFoundError:
        pass
    unique_rows = existing_unique

    total_coins = len(cmc_with_dates)
    written_rows = 0
    start_time = now_ts()

    init_csv(OUTPUT_CSV, header)

    with open(OUTPUT_CSV, "a", newline='', encoding='utf-8') as fh:
        writer = csv.DictWriter(fh, fieldnames=header)

        def worker(entry):
            coin, last_date = entry
            sym = coin["symbol"]
            cmc_id = coin["cmc_id"]
            bin_pair = find_binance_pair(sym)
            if not bin_pair:
                return 0, sym
            start_dt = max(last_date + timedelta(days=1), ten_years_ago())
            end_dt = now_ts()
            if start_dt >= end_dt:
                return 0, sym
            klines = fetch_binance_klines_full(bin_pair, start_ts=start_dt, end_ts=end_dt)
            if not klines:
                return 0, sym
            stats = fetch_binance_24h(bin_pair)
            price = fetch_binance_price(bin_pair)
            rows_to_write = []
            written_local = 0
            for k in klines:
                try:
                    date_str = datetime.fromtimestamp(k[0]/1000, tz=timezone.utc).strftime("%Y-%m-%d")
                except:
                    continue
                key = (sym, date_str)
                with unique_lock:
                    if key in unique_rows:
                        continue
                    unique_rows.add(key)
                row = {
                    "Coin_ID": cmc_id,
                    "Symbol": sym,
                    "Date": date_str,
                    "Open": k[1],
                    "High": k[2],
                    "Low": k[3],
                    "Close": k[4],
                    "Volume": k[5],
                    "Price_24h": price,
                    "Change_24h": stats.get("priceChangePercent"),
                    "Volume_24h": stats.get("quoteVolume") or stats.get("volume"),
                    "High_24h": stats.get("highPrice"),
                    "Low_24h": stats.get("lowPrice")
                }
                rows_to_write.append(row)
                written_local += 1
            if rows_to_write:
                with csv_lock:
                    writer.writerows(rows_to_write)
                    fh.flush()
            return written_local, sym

        with ThreadPoolExecutor(max_workers=MAX_WORKERS) as ex:
            futures = {ex.submit(worker, entry): entry for entry in cmc_with_dates}
            for idx, fut in enumerate(as_completed(futures), 1):
                try:
                    got, sym = fut.result()
                except:
                    got, sym = 0, "?"
                written_rows += got
                percent_done = idx / total_coins * 100
                elapsed = (now_ts() - start_time).total_seconds()
                avg_time_per_coin = elapsed / idx if idx else 0
                remaining_time = avg_time_per_coin * (total_coins - idx)
                eta_str = str(timedelta(seconds=int(remaining_time)))
                print(f"[Filter 3] {percent_done:.1f}% complete — last: {sym}, rows added: {got}, ETA: {eta_str}")

    return written_rows

def run_pipeline(measure_if_empty=True):
    t_start = now_ts()
    print(f"=== PIPELINE START {format_dt(t_start)} ===")

    db_empty = (not os.path.exists(OUTPUT_CSV)) or os.path.getsize(OUTPUT_CSV) == 0
    if measure_if_empty and not db_empty:
        print("[run_pipeline] DB not empty — measurement mode requires empty DB to compare times.")

    cmc_top = filter1_get_top_cmc(TOP_N)
    print(f"Filter1: {len(cmc_top)} coins")

    cmc_with_dates = filter2_last_date(cmc_top)
    total_rows = filter3_fill_missing(cmc_with_dates)

    t_end = now_ts()
    total_time = (t_end - t_start).total_seconds()
    print(f"Total rows written: {total_rows}")
    if measure_if_empty and db_empty:
        print(f"=== SCORE (seconds to fill empty CSV): {total_time:.2f} ===")
    print(f"Total pipeline time (seconds): {total_time:.2f}")
    print(f"=== PIPELINE END {format_dt(t_end)} ===")

if __name__ == "__main__":
    run_pipeline()
