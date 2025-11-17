import WebSocket from "ws";
import type { MarketData } from "../interfaces.js";
import { tickers } from "../interfaces.js";

export function StartKUCOINStream(onData: (data: MarketData) => void) {
    const wsURL = `wss://ws-api-spot.kucoin.com/?token=2neAiuYvAU61ZDXANAGAsiL4-iAExhsBXZxftpOeh_55i3Ysy2q2LEsEWU64mdzUOPusi34M_wGoSf7iNyEWJ7B_u1TcHNXoHACPa1DaJ_JQu2L-usGiZtiYB9J6i9GjsxUuhPw3Blq6rhZlGykT3Vp1phUafnulOOpts-MEmEHBtjcd1zOdPlFnaoVngajfJBvJHl5Vs9Y=.mEV7aYYyyiwWDFA9sYBXEw==`;

    let reconnectAttempt = 0;
    const maxReconnectDelay = 30000;

    const connect = () => {
        const kuCoinSocket = new WebSocket(wsURL);

        kuCoinSocket.on('open', () => {
            console.log(`successfully connected to OKX server!`);
            reconnectAttempt = 0;

            tickers.forEach((ticker, index) => {
                const topic = `/market/ticker:${ticker.toUpperCase().replace('USDT', '-USDT')}`;

                const subscribeMsg = {
                    id: String(index + 1),
                    type: "subscribe",
                    topic: topic,
                    privateChannel: false,
                    response: true
                };

                console.log('Sending KUCOIN subscription:', JSON.stringify(subscribeMsg, null, 2));
                kuCoinSocket.send(JSON.stringify(subscribeMsg));
            });
        });

        try {
            kuCoinSocket.on('message', (data: WebSocket.Data) => {
                const message = data.toString();
                const parsed = JSON.parse(message);

                console.log('Raw KUCOIN message:', JSON.stringify(parsed, null, 2));

                if (parsed.topic && parsed.data && parsed.data.price) {
                    const price = parseFloat(parsed.data.price);
                    const symbol = parsed.topic.split(':')[1].toLowerCase().replace('-', '');
                    const time = parsed.data.time || Date.now();

                    const marketData: MarketData = {
                        symbol,
                        price: price.toString(),
                        exchange: 'kucoin',
                        time
                    };

                    console.log('Emitting KUCOIN market data:', marketData);
                    onData(marketData);
                }
            });
        } catch (err: unknown) {
            console.error(`KUCOIN message parse error: ${err}`)
        }

        kuCoinSocket.on('close', () => {
            console.warn(`Disconnecting from KUCOIN server!`),
                attemptReconnect();
        })

        kuCoinSocket.on('error', (err: unknown) => {
            console.error(`unexpected error: ${err}`);
            kuCoinSocket.close();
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