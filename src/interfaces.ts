export interface MarketData {
    symbol: string,
    price: string,
    time: number,
    exchange: "binance" | "okx" | "bybit" | 'kraken' | 'kucoin' | 'bitfilex',
}

export const tickers = ['solusdt', 'btcusdt', 'ethusdt', 'bnbusdt', 'xrpusdt', 'ltcusdt', 'dogeusdt'];
