# lstm_analysis_refactored.py
# Patterns: Strategy, Template Method, Decorator
import pandas as pd
import numpy as np
from abc import ABC, abstractmethod
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.preprocessing import MinMaxScaler
from keras.models import Sequential
from keras.layers import Dense, LSTM, Dropout


# =========================
# Utilities (same logic)
# =========================
def create_sequences(X: np.ndarray, y: np.ndarray, window: int = 30):
    X_seq, y_seq = [], []
    for i in range(window, len(X)):
        X_seq.append(X[i - window:i])
        y_seq.append(y[i])
    return np.array(X_seq), np.array(y_seq)


def rmse(y_true, y_pred):
    return np.sqrt(mean_squared_error(y_true, y_pred))


def mape(y_true, y_pred):
    eps = 1e-8
    return np.mean(np.abs((y_true - y_pred) / (y_true + eps))) * 100


# =========================
# Strategy Pattern
# =========================
class ForecastingStrategy(ABC):
    @abstractmethod
    def fit(self, train_X, train_y, val_X, val_y):
        pass

    @abstractmethod
    def predict(self, X: np.ndarray) -> np.ndarray:
        pass


class LSTMForecastStrategy(ForecastingStrategy):
    """
    Concrete Strategy: exactly your Sequential LSTM model.
    """

    def __init__(self, lookback: int, n_features: int):
        self.lookback = lookback
        self.n_features = n_features
        self.model = Sequential([
            LSTM(64, return_sequences=True, input_shape=(lookback, n_features)),
            Dropout(0.2),
            LSTM(64),
            Dropout(0.2),
            Dense(32, activation="relu"),
            Dense(1, activation="linear")
        ])
        self.model.compile(loss="mse", optimizer="adam")

    def fit(self, train_X, train_y, val_X, val_y):
        self.model.fit(
            train_X, train_y,
            validation_data=(val_X, val_y),
            epochs=20,
            batch_size=64,
            verbose=0
        )

    def predict(self, X: np.ndarray) -> np.ndarray:
        return self.model.predict(X, verbose=0)


# =========================
# Decorator Pattern
# =========================
class ForecastingStrategyDecorator(ForecastingStrategy):
    def __init__(self, wrapped: ForecastingStrategy):
        self.wrapped = wrapped

    def fit(self, train_X, train_y, val_X, val_y):
        return self.wrapped.fit(train_X, train_y, val_X, val_y)

    def predict(self, X: np.ndarray) -> np.ndarray:
        return self.wrapped.predict(X)


class LoggingForecastDecorator(ForecastingStrategyDecorator):
    def __init__(self, wrapped: ForecastingStrategy, name: str = "MODEL"):
        super().__init__(wrapped)
        self.name = name

    def fit(self, train_X, train_y, val_X, val_y):
        print(f"[{self.name}] Training started...")
        result = super().fit(train_X, train_y, val_X, val_y)
        print(f"[{self.name}] Training finished.")
        return result

    def predict(self, X: np.ndarray) -> np.ndarray:
        return super().predict(X)


# =========================
# Template Method Pattern
# =========================
class AnalysisPipeline(ABC):
    """
    Template Method: run() defines the fixed workflow.
    Subclasses implement steps, without changing the overall algorithm structure.
    """

    def run(self):
        df = self.load_data()
        return self.process(df)

    @abstractmethod
    def load_data(self) -> pd.DataFrame:
        pass

    @abstractmethod
    def process(self, df: pd.DataFrame):
        pass


class LSTMAnalysisPipeline(AnalysisPipeline):
    def __init__(
        self,
        input_csv: str = "../top_1000_crypto_data_final.csv",
        lookback: int = 30,
        forecast_days: int = 7,
        train_split: float = 0.7,
        strategy_factory=None
    ):
        self.input_csv = input_csv
        self.lookback = lookback
        self.forecast_days = forecast_days
        self.train_split = train_split

        # strategy_factory(symbol, lookback, n_features) -> ForecastingStrategy
        self.strategy_factory = strategy_factory or (lambda symbol, lb, nf: LoggingForecastDecorator(
            LSTMForecastStrategy(lb, nf), name=f"LSTM-{symbol}"
        ))

    def load_data(self) -> pd.DataFrame:
        df = pd.read_csv(self.input_csv)
        df["Date"] = pd.to_datetime(df["Date"])
        df = df.dropna()
        return df

    def process(self, df: pd.DataFrame):
        symbols = df["Symbol"].unique()

        all_forecasts = []
        all_metrics = []

        for symbol in symbols:
            print(f"\n==================== {symbol} ====================")

            coin = df[df["Symbol"] == symbol].copy()
            coin = coin.sort_values("Date").reset_index(drop=True)

            if len(coin) <= self.lookback + 10:
                print("No data for symbol " + symbol)
                continue

            features = coin[["Open", "High", "Low", "Close", "Volume"]]
            target = coin[["Close"]]

            feature_scaler = MinMaxScaler()
            target_scaler = MinMaxScaler()

            features_scaled = feature_scaler.fit_transform(features.values)
            target_scaled = target_scaler.fit_transform(target.values)

            X_seq, y_seq = create_sequences(features_scaled, target_scaled, window=self.lookback)

            split_idx = int(len(X_seq) * self.train_split)
            train_X, val_X = X_seq[:split_idx], X_seq[split_idx:]
            train_y, val_y = y_seq[:split_idx], y_seq[split_idx:]

            # Strategy used here
            strategy = self.strategy_factory(symbol, self.lookback, features.shape[1])
            strategy.fit(train_X, train_y, val_X, val_y)

            val_pred_scaled = strategy.predict(val_X)
            val_pred = target_scaler.inverse_transform(val_pred_scaled)
            val_true = target_scaler.inverse_transform(val_y)

            rmse_val = rmse(val_true, val_pred)
            mape_val = mape(val_true, val_pred)
            r2_val = r2_score(val_true, val_pred)

            print(f"RMSE: {rmse_val:.4f}")
            print(f"MAPE: {mape_val:.2f}%")
            print(f"R2:   {r2_val:.4f}")

            all_metrics.append({
                "Symbol": symbol,
                "RMSE": rmse_val,
                "MAPE": mape_val,
                "R2": r2_val,
                "Validation_Samples": len(val_true)
            })

            # ================= FUTURE FORECAST =================
            last_window = features_scaled[-self.lookback:].copy()
            future_preds_scaled = []
            current_window = last_window.copy()

            for _ in range(self.forecast_days):
                next_close_scaled = strategy.predict(current_window[np.newaxis, ...])[0, 0]
                future_preds_scaled.append(next_close_scaled)

                next_row = current_window[-1].copy()
                next_row[3] = next_close_scaled  # Close position (same as your code)
                current_window = np.vstack([current_window[1:], next_row])

            future_preds = target_scaler.inverse_transform(
                np.array(future_preds_scaled).reshape(-1, 1)
            ).flatten()

            future_dates = pd.date_range(
                coin["Date"].iloc[-1] + pd.Timedelta(days=1),
                periods=self.forecast_days,
                freq="D"
            )

            future_df = pd.DataFrame({
                "Symbol": symbol,
                "Date": future_dates,
                "Predicted_Close": future_preds
            })

            all_forecasts.append(future_df)

        # =========================================================
        # SAVE CSV FILES (same output names as you had)
        # =========================================================
        if all_forecasts:
            pd.concat(all_forecasts, ignore_index=True).to_csv("../LSTM_output.csv", index=False)
        else:
            pd.DataFrame(columns=["Symbol", "Date", "Predicted_Close"]).to_csv("../LSTM_output.csv", index=False)

        pd.DataFrame(all_metrics).to_csv("LSTM_strat_micro.csv", index=False)

        print("\n Predictions → LSTM_output.csv")
        print(" Evaluation  → LSTM_strat_micro.csv")

        return all_metrics


if __name__ == "__main__":
    pipeline = LSTMAnalysisPipeline()
    pipeline.run()
