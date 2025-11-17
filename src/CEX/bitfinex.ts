import WebSocket from "ws";
import type { MarketData } from "../interfaces.js";
import { tickers } from "../interfaces.js";

export function StartBitfinexStream(onData: (data: MarketData) => void) {
    const wsURL = `wss://api-pub.bitfinex.com/ws/2`;

    let reconnectAttempt = 0;
    const maxReconnectDelay = 30000;

    const connect = () => {
        const BitfinexSocket = new WebSocket(wsURL);
        const chanIdToSymbol = new Map();

        BitfinexSocket.on('open', () => {
            console.log(`successfully connected to BITFINEX server!`);
            reconnectAttempt = 0;

            tickers.forEach(ticker => {
                const subscribeMsg = {
                    event: 'subscribe',
                    channel: 'ticker',
                    symbol: `t${ticker.toUpperCase().replace('USDT', 'USD')}`
                };

                console.log('Sending BITFINEX subscription:', JSON.stringify(subscribeMsg, null, 2));
                BitfinexSocket.send(JSON.stringify(subscribeMsg));
            });
        });

        try {
            BitfinexSocket.on('message', (data: WebSocket.Data) => {
                const message = data.toString();
                const parsed = JSON.parse(message);

                console.log('Raw BITFINEX message:', JSON.stringify(parsed, null, 2));

                if (parsed.event === 'subscribed' && parsed.channel === 'ticker') {
                    chanIdToSymbol.set(parsed.chanId, parsed.symbol);
                    console.log(`Subscribed to ${parsed.symbol} with channel ID ${parsed.chanId}`);
                } else if (Array.isArray(parsed)) {
                    const chanId = parsed[0];

                    if (chanIdToSymbol.has(chanId)) {
                        const symbol = chanIdToSymbol.get(chanId);
                        const ssymbol = symbol
                            .toLowerCase()
                            .replace('t', '')
                            .replace('usd', 'usdt');
                        const price = parsed[1][6];
                        const time = Date.now();

                        const marketData: MarketData = {
                            symbol: ssymbol,
                            price,
                            exchange: 'bitfilex',
                            time
                        }

                        console.log('Emitting BITFILEX market data:', marketData);
                        onData(marketData);
                    }
                }

            })

        } catch (err: unknown) {
            console.error(`BITFINEX message parse error: ${err}`);
        };

        BitfinexSocket.on('close', () => {
            console.warn(`Disconnecting from BITFINEX server!`);
            attemptReconnect();
        })

        BitfinexSocket.on('error', (err: unknown) => {
            console.error(`unexpected error: ${err}`);
            BitfinexSocket.close();
        })
    }

    const attemptReconnect = () => {
        reconnectAttempt++;
        const delay = Math.min(1000 * (2 ** reconnectAttempt), maxReconnectDelay);

        setTimeout(() => {
            connect();
        }, delay);
    }

    connect();

}