export interface MarketData {
    symbol: string,
    price: string,
    time: number,
    exchange: "binance" | "okx",
}

export const tickers = ['solusdt', 'btcusdt', 'ethusdt', 'bnbusdt', 'xrpusdt', 'ltcusdt'];
