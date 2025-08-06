import yfinance as yf
import matplotlib.pyplot as plt
import pandas as pd

# 1. 데이터 다운로드
ticker = 'AMD'
data = yf.download(ticker, period='6mo', interval='1d', auto_adjust=False)

# 2. 이동평균선
data['MA_5'] = data['Close'].rolling(window=5).mean()
data['MA_20'] = data['Close'].rolling(window=20).mean()
data['MA_60'] = data['Close'].rolling(window=60).mean()

# 3. RSI 계산
delta = data['Close'].diff()
gain = delta.where(delta > 0, 0)
loss = -delta.where(delta < 0, 0)
avg_gain = gain.rolling(window=14).mean()
avg_loss = loss.rolling(window=14).mean()
rs = avg_gain / avg_loss
data['RSI'] = 100 - (100 / (1 + rs))

# 4. MACD 계산
ema_12 = data['Close'].ewm(span=12, adjust=False).mean()
ema_26 = data['Close'].ewm(span=26, adjust=False).mean()
data['MACD'] = ema_12 - ema_26
data['Signal'] = data['MACD'].ewm(span=9, adjust=False).mean()

# 5. 지지/저항선 추정 함수
def find_levels(df, window=5):
    support = []
    resistance = []
    for i in range(window, len(df) - window):
        local_min = df['Low'].iloc[i - window:i + window]
        local_max = df['High'].iloc[i - window:i + window]
        current_low = df['Low'].iloc[i]
        current_high = df['High'].iloc[i]
        
        if pd.isna(current_low) or pd.isna(current_high):
            continue  # NaN이면 건너뛰기
        
        if current_low == local_min.min():
            support.append((df.index[i], current_low))
        if current_high == local_max.max():
            resistance.append((df.index[i], current_high))
    return support, resistance

support, resistance = find_levels(data)
print(f"지원선 갯수: {len(support)}, 저항선 갯수: {len(resistance)}")


# 6. 시각화
fig, axs = plt.subplots(3, 1, figsize=(14, 12), sharex=True)

# (1) 종가 + 이동평균선 + 지지/저항선
axs[0].plot(data['Close'], label='Close', linewidth=1.2)
axs[0].plot(data['MA_5'], label='MA 5')
axs[0].plot(data['MA_20'], label='MA 20')
axs[0].plot(data['MA_60'], label='MA 60')
for s in support:
    axs[0].hlines(s[1], xmin=s[0], xmax=data.index[-1], colors='green', linestyles='dashed', alpha=0.5)
for r in resistance:
    axs[0].hlines(r[1], xmin=r[0], xmax=data.index[-1], colors='red', linestyles='dashed', alpha=0.5)
axs[0].set_title(f'{ticker} Price + MA + Support/Resistance')
axs[0].legend()
axs[0].grid(True)

# (2) RSI
axs[1].plot(data['RSI'], label='RSI', color='purple')
axs[1].axhline(70, color='red', linestyle='--', alpha=0.5)
axs[1].axhline(30, color='green', linestyle='--', alpha=0.5)
axs[1].set_title('RSI (14-day)')
axs[1].legend()
axs[1].grid(True)

# (3) MACD
axs[2].plot(data['MACD'], label='MACD', color='blue')
axs[2].plot(data['Signal'], label='Signal', color='orange')
axs[2].axhline(0, color='gray', linestyle='--', alpha=0.5)
axs[2].set_title('MACD')
axs[2].legend()
axs[2].grid(True)

plt.tight_layout()
plt.show()