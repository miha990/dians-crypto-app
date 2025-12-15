import pandas as pd
import numpy as np
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.preprocessing import MinMaxScaler
from keras.models import Sequential
from keras.layers import Dense, LSTM, Dropout

# =========================================================
# LOAD DATA
# =========================================================
df = pd.read_csv("top_1000_crypto_data_final.csv")

df["Date"] = pd.to_datetime(df["Date"])
df = df.dropna()

symbols = df["Symbol"].unique()

lookback = 30
N = 7

# >>> НОВО <<<
all_forecasts = []
all_metrics = []


def create_sequences(X: np.ndarray, y: np.ndarray, window: int = 30):
    X_seq, y_seq = [], []
    for i in range(window, len(X)):
        X_seq.append(X[i-window:i])
        y_seq.append(y[i])
    return np.array(X_seq), np.array(y_seq)


def rmse(y_true, y_pred):
    return np.sqrt(mean_squared_error(y_true, y_pred))


def mape(y_true, y_pred):
    eps = 1e-8
    return np.mean(np.abs((y_true - y_pred) / (y_true + eps))) * 100


# =========================================================
# LOOP ЗА СЕКОЈ СИМБОЛ
# =========================================================
for symbol in symbols:

    print(f"\n==================== {symbol} ====================")

    coin = df[df["Symbol"] == symbol].copy()
    coin = coin.sort_values("Date").reset_index(drop=True)

    if len(coin) <= lookback + 10:
        print("No data for symbol " + symbol)
        continue

    features = coin[["Open", "High", "Low", "Close", "Volume"]]
    target = coin[["Close"]]

    feature_scaler = MinMaxScaler()
    target_scaler = MinMaxScaler()

    features_scaled = feature_scaler.fit_transform(features.values)
    target_scaled = target_scaler.fit_transform(target.values)

    X_seq, y_seq = create_sequences(features_scaled, target_scaled, window=lookback)

    split_idx = int(len(X_seq) * 0.7)
    train_X, val_X = X_seq[:split_idx], X_seq[split_idx:]
    train_y, val_y = y_seq[:split_idx], y_seq[split_idx:]

    model = Sequential([
        LSTM(64, return_sequences=True, input_shape=(lookback, features.shape[1])),
        Dropout(0.2),
        LSTM(64),
        Dropout(0.2),
        Dense(32, activation="relu"),
        Dense(1, activation="linear")
    ])

    model.compile(loss="mse", optimizer="adam")

    model.fit(
        train_X, train_y,
        validation_data=(val_X, val_y),
        epochs=20,
        batch_size=64,
        verbose=0
    )

    val_pred_scaled = model.predict(val_X, verbose=0)
    val_pred = target_scaler.inverse_transform(val_pred_scaled)
    val_true = target_scaler.inverse_transform(val_y)

    rmse_val = rmse(val_true, val_pred)
    mape_val = mape(val_true, val_pred)
    r2_val = r2_score(val_true, val_pred)

    print(f"RMSE: {rmse_val:.4f}")
    print(f"MAPE: {mape_val:.2f}%")
    print(f"R2:   {r2_val:.4f}")

    # >>> НОВО: зачувување на метрики <<<
    all_metrics.append({
        "Symbol": symbol,
        "RMSE": rmse_val,
        "MAPE": mape_val,
        "R2": r2_val,
        "Validation_Samples": len(val_true)
    })

    # ================= FUTURE FORECAST =================
    last_window = features_scaled[-lookback:].copy()
    future_preds_scaled = []
    current_window = last_window.copy()

    for _ in range(N):
        next_close_scaled = model.predict(current_window[np.newaxis, ...], verbose=0)[0, 0]
        future_preds_scaled.append(next_close_scaled)

        next_row = current_window[-1].copy()
        next_row[3] = next_close_scaled
        current_window = np.vstack([current_window[1:], next_row])

    future_preds = target_scaler.inverse_transform(
        np.array(future_preds_scaled).reshape(-1, 1)
    ).flatten()

    future_dates = pd.date_range(
        coin["Date"].iloc[-1] + pd.Timedelta(days=1),
        periods=N,
        freq="D"
    )

    future_df = pd.DataFrame({
        "Symbol": symbol,
        "Date": future_dates,
        "Predicted_Close": future_preds
    })

    all_forecasts.append(future_df)


# =========================================================
# SAVE CSV FILES
# =========================================================
pd.concat(all_forecasts, ignore_index=True).to_csv(
    "LSTM_output.csv",
    index=False
)

pd.DataFrame(all_metrics).to_csv(
    "LSTM_output.csv.csv",
    index=False
)

print("\n Predictions → LSTM_output.csv.csv")
print(" Evaluation  → LSTM_output.csv.csv")
