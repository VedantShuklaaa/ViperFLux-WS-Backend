import WebSocket from 'ws';
import type { MarketData } from '../interfaces.js';
import { tickers } from '../interfaces.js';

export function StartKrakenStream(onData: (data: MarketData) => void) {
    const wsURL = `wss://ws.kraken.com`;

    let reconnectAttempt = 0;
    const maxReconnectDelay = 30000;

    const connect = () => {
        const KrakenSocket = new WebSocket(wsURL);

        KrakenSocket.on('open', () => {
            console.log(`successfully connected to Kraken server!`);
            reconnectAttempt = 0;

            const subscribeMsg = {
                event: "subscribe",
                pair: tickers.map(ticker => {
                    let pair = ticker.toUpperCase();
                    if (pair.includes('BTC')) {
                        pair = pair.replace('BTC', 'XBT');
                    }
                    return pair.replace('USDT', '/USDT');
                }
                ),
                subscription: {
                    name: "ticker"
                }
            }

            console.log('Sending KRAKEN subscription:', JSON.stringify(subscribeMsg, null, 2));
            KrakenSocket.send(JSON.stringify(subscribeMsg));
        })

        try {
            KrakenSocket.on('message', (data: WebSocket.Data) => {
                const message = data.toString();
                const parsed = JSON.parse(message);

                console.log('Raw Kraken message:', JSON.stringify(parsed, null, 2));

                if (parsed.event === 'subscriptionStatus') {
                    console.log('Kraken subscription status:', parsed);
                    return;
                }

                if (Array.isArray(parsed) && parsed.length >= 4) {
                    const data = parsed[1];
                    console.log(`data: ${data}`)
                    const channelName = parsed[2];
                    console.log(`channelName: ${channelName}`)
                    const pair = parsed[3];
                    console.log(`Pair: ${pair}`)

                    if (channelName === 'ticker' && data.c) {
                        const price = parseFloat(data.c[0]); 
                        const symbol = pair.toLowerCase().replace('/', '').replace('xbt', 'btc');
                        const time = Date.now();

                        const marketData: MarketData = {
                            price: price.toString(),
                            symbol,
                            exchange: 'kraken',
                            time
                        }

                        console.log('Emitting KRAKEN market data:', marketData);
                        onData(marketData);
                    }
                }
            })

        } catch (err: unknown) {
            console.error(`KRAKEN message parse error: ${err}`);
        }

        KrakenSocket.on('close', () => {
            console.warn(`Disconnecting from KRAKEN server!`);
            attemptReconnect();
        });

        KrakenSocket.on('error', (err: unknown) => {
            console.error(`unexprected error: ${err}`);
        });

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
