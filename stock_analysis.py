import yfinance as yf
import matplotlib.pyplot as plt
import pandas as pd
import numpy as np

# 1. 데이터 다운로드
ticker = 'AMD'
try:
    data = yf.download(ticker, period='6mo', interval='1d', auto_adjust=False, timeout=60)
    if data.empty:
        print("데이터를 가져올 수 없습니다. 다른 기간으로 시도합니다...")
        data = yf.download(ticker, period='3mo', interval='1d', auto_adjust=False, timeout=60)
except Exception as e:
    print(f"데이터 다운로드 오류: {e}")
    print("샘플 데이터로 대체합니다...")
    # 샘플 데이터 생성 (실제 사용시에는 제거)
    import datetime
    dates = pd.date_range(start='2024-01-01', end='2024-06-30', freq='D')
    np.random.seed(42)
    base_price = 100
    prices = []
    for i in range(len(dates)):
        base_price += np.random.normal(0, 2)
        prices.append(base_price)
    
    data = pd.DataFrame({
        'Open': [p + np.random.normal(0, 0.5) for p in prices],
        'High': [p + abs(np.random.normal(0, 1)) for p in prices],
        'Low': [p - abs(np.random.normal(0, 1)) for p in prices],
        'Close': prices,
        'Volume': [np.random.randint(1000000, 10000000) for _ in prices]
    }, index=dates)

print(f"데이터 크기: {len(data)} 행")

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
    
    # numpy 배열로 변환하여 처리
    low_values = df['Low'].values
    high_values = df['High'].values
    
    for i in range(window, len(df) - window):
        local_min_window = low_values[i - window:i + window + 1]
        local_max_window = high_values[i - window:i + window + 1]
        current_low = low_values[i]
        current_high = high_values[i]
        
        if np.isnan(current_low) or np.isnan(current_high):
            continue  # NaN이면 건너뛰기
        
        if current_low == np.min(local_min_window):
            support.append((df.index[i], current_low))
        if current_high == np.max(local_max_window):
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
plt.savefig('amd_stock_analysis.png', dpi=300, bbox_inches='tight')
print("차트가 'amd_stock_analysis.png' 파일로 저장되었습니다.")
plt.show()