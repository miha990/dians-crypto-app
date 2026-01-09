# technical_analysis_refactored.py
# Patterns: Strategy, Template Method, Decorator
import pandas as pd
import numpy as np
from abc import ABC, abstractmethod

from ta.momentum import RSIIndicator, StochasticOscillator
from ta.trend import ADXIndicator, MACD, SMAIndicator, EMAIndicator, WMAIndicator, CCIIndicator
from ta.volatility import BollingerBands
import talib


# =========================
# Decorator utilities
# =========================
def log_step(step_name: str):
    def decorator(func):
        def wrapper(*args, **kwargs):
            print(f"[STEP] {step_name} ...")
            return func(*args, **kwargs)

        return wrapper

    return decorator


# =========================
# Strategy Pattern for Indicators
# =========================
class IndicatorStrategy(ABC):
    @abstractmethod
    def apply(self, df: pd.DataFrame) -> pd.DataFrame:
        pass


class OscillatorsStrategy(IndicatorStrategy):
    def apply(self, df: pd.DataFrame) -> pd.DataFrame:
        close = df["Close"]
        high = df["High"]
        low = df["Low"]

        df["RSI_14"] = RSIIndicator(close=close, window=14).rsi()

        macd = MACD(close=close, window_slow=26, window_fast=12, window_sign=9)
        df["MACD"] = macd.macd()
        df["MACD_signal"] = macd.macd_signal()
        df["MACD_hist"] = macd.macd_diff()

        stoch = StochasticOscillator(high=high, low=low, close=close, window=14, smooth_window=3)
        df["Stoch_%K"] = stoch.stoch()
        df["Stoch_%D"] = stoch.stoch_signal()

        adx = ADXIndicator(high=high, low=low, close=close, window=14)
        df["ADX_14"] = adx.adx()
        df["+DI_14"] = adx.adx_pos()
        df["-DI_14"] = adx.adx_neg()

        cci = CCIIndicator(high=high, low=low, close=close, window=20)
        df["CCI_20"] = cci.cci()

        return df


class MovingAveragesStrategy(IndicatorStrategy):
    def apply(self, df: pd.DataFrame) -> pd.DataFrame:
        close = df["Close"]
        volume = df["Volume"]

        df["SMA_20"] = SMAIndicator(close=close, window=20).sma_indicator()
        df["SMA_50"] = SMAIndicator(close=close, window=50).sma_indicator()

        df["EMA_20"] = EMAIndicator(close=close, window=20).ema_indicator()
        df["EMA_50"] = EMAIndicator(close=close, window=50).ema_indicator()

        # keep talib logic exactly
        df["WMA_20"] = talib.WMA(close.values, timeperiod=20)
        df["WMA_50"] = talib.WMA(close.values, timeperiod=50)

        bb = BollingerBands(close=close, window=20, window_dev=2)
        df["BB_Middle"] = bb.bollinger_mavg()
        df["BB_Upper"] = bb.bollinger_hband()
        df["BB_Lower"] = bb.bollinger_lband()

        df["VMA_20"] = volume.rolling(window=20).mean()
        df["VMA_50"] = volume.rolling(window=50).mean()

        return df


# =========================
# Signals logic (same)
# =========================
def rsi_signal(value: float) -> str:
    if np.isnan(value):
        return "Hold"
    if value < 30:
        return "Buy"
    elif value > 70:
        return "Sell"
    else:
        return "Hold"


def macd_signal(macd_value: float, signal_value: float) -> str:
    if np.isnan(macd_value) or np.isnan(signal_value):
        return "Hold"
    if macd_value > signal_value:
        return "Buy"
    elif macd_value < signal_value:
        return "Sell"
    else:
        return "Hold"


def stoch_signal(k: float, d: float) -> str:
    if np.isnan(k) or np.isnan(d):
        return "Hold"
    if k < 20 and d < 20 and k > d:
        return "Buy"
    elif k > 80 and d > 80 and k < d:
        return "Sell"
    else:
        return "Hold"


def adx_signal(adx_value: float, plus_di: float, minus_di: float) -> str:
    if np.isnan(adx_value) or np.isnan(plus_di) or np.isnan(minus_di):
        return "Hold"
    if adx_value > 25:
        if plus_di > minus_di:
            return "Buy"
        elif plus_di < minus_di:
            return "Sell"
    return "Hold"


def cci_signal(value: float) -> str:
    if np.isnan(value):
        return "Hold"
    if value < -100:
        return "Buy"
    elif value > 100:
        return "Sell"
    else:
        return "Hold"


def ma_crossover_signal(short_ma: float, long_ma: float) -> str:
    if np.isnan(short_ma) or np.isnan(long_ma):
        return "Hold"
    if short_ma > long_ma:
        return "Buy"
    elif short_ma < long_ma:
        return "Sell"
    else:
        return "Hold"


class SignalStrategy(IndicatorStrategy):
    def apply(self, df: pd.DataFrame) -> pd.DataFrame:
        df["RSI_Signal"] = df["RSI_14"].apply(rsi_signal)
        df["MACD_Signal"] = df.apply(lambda row: macd_signal(row["MACD"], row["MACD_signal"]), axis=1)
        df["Stoch_Signal"] = df.apply(lambda row: stoch_signal(row["Stoch_%K"], row["Stoch_%D"]), axis=1)
        df["ADX_Signal"] = df.apply(lambda row: adx_signal(row["ADX_14"], row["+DI_14"], row["-DI_14"]), axis=1)
        df["CCI_Signal"] = df["CCI_20"].apply(cci_signal)

        df["SMA_Crossover_Signal"] = df.apply(lambda row: ma_crossover_signal(row["SMA_20"], row["SMA_50"]), axis=1)
        df["EMA_Crossover_Signal"] = df.apply(lambda row: ma_crossover_signal(row["EMA_20"], row["EMA_50"]), axis=1)

        def bb_signal(close, lower, upper):
            if np.isnan(close) or np.isnan(lower) or np.isnan(upper):
                return "Hold"
            if close < lower:
                return "Buy"
            elif close > upper:
                return "Sell"
            else:
                return "Hold"

        df["BB_Signal"] = df.apply(lambda row: bb_signal(row["Close"], row["BB_Lower"], row["BB_Upper"]), axis=1)
        return df


# =========================
# Context that runs strategies
# =========================
class IndicatorEngine:
    def __init__(self, strategies):
        self.strategies = strategies

    def apply_all(self, df: pd.DataFrame) -> pd.DataFrame:
        for s in self.strategies:
            df = s.apply(df)
        return df


# =========================
# Template Method for workflow
# =========================
class TechnicalAnalysisPipeline:
    def __init__(self, csv_path: str):
        self.csv_path = csv_path
        self.engine = IndicatorEngine([
            OscillatorsStrategy(),
            MovingAveragesStrategy(),
            SignalStrategy()
        ])

    @log_step("Load data")
    def load_data(self) -> pd.DataFrame:
        df = pd.read_csv(self.csv_path)
        df["Date"] = pd.to_datetime(df["Date"])
        df = df.sort_values("Date")
        df = df.set_index("Date")
        df = df[["Coin_ID", "Symbol", "Open", "High", "Low", "Close", "Volume"]]
        return df

    @staticmethod
    def resample_timeframe(df: pd.DataFrame, rule: str) -> pd.DataFrame:
        agg_dict = {
            "Coin_ID": "last",
            "Symbol": "last",
            "Open": "first",
            "High": "max",
            "Low": "min",
            "Close": "last",
            "Volume": "sum",
        }
        return df.resample(rule).agg(agg_dict).dropna(subset=["Close"])

    @log_step("Process timeframe with indicators + signals")
    def process_timeframe(self, df: pd.DataFrame) -> pd.DataFrame:
        return self.engine.apply_all(df)

    def run(self):
        df_raw = self.load_data()

        df_daily = self.resample_timeframe(df_raw, "1D")
        df_daily = self.process_timeframe(df_daily)
        df_daily.to_csv("daily_micro.csv")

        df_weekly = self.resample_timeframe(df_raw, "1W")
        df_weekly = self.process_timeframe(df_weekly)
        df_weekly.to_csv("weekly_micro.csv")

        df_monthly = self.resample_timeframe(df_raw, "1M")
        df_monthly = self.process_timeframe(df_monthly)
        df_monthly.to_csv("monthly_micro.csv")

        print("\nProcessing completed. CSVs saved:")
        print(" - daily_micro.csv")
        print(" - weekly_micro.csv")
        print(" - monthly_micro.csv")


if __name__ == "__main__":
    pipeline = TechnicalAnalysisPipeline("../top_1000_crypto_data_final.csv")
    pipeline.run()
