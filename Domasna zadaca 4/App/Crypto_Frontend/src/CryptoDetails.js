import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Chart from 'chart.js/auto';

export default function CryptoDetails({ watchlist, setWatchlist }) {
    const [coinsData, setCoinsData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const perPage = 100;
    const [currentSymbol, setCurrentSymbol] = useState(null);
    const [currentPeriod, setCurrentPeriod] = useState('1m');
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();
    const [selectedCoinName, setSelectedCoinName] = useState(null);

    const priceChartRef = useRef(null);
    const volumeChartRef = useRef(null);
    const changeChartRef = useRef(null);

    const periods = ['1d','1w','1m','1y','5y','10y'];

    useEffect(() => { fetchCoins(); }, []);
    useEffect(() => { if(currentSymbol) loadCoinHistory(currentSymbol, currentPeriod); }, [currentSymbol, currentPeriod]);

    function toggleWatchlist(symbol){
        const inList = watchlist.find(c => c.symbol === symbol);
        if(inList) setWatchlist(watchlist.filter(c => c.symbol !== symbol));
        else {
            const coin = coinsData.find(c => c.symbol === symbol);
            if(coin) setWatchlist([...watchlist, coin]);
        }
    }

    async function fetchCoins() {
        try {
            const res = await fetch('https://api.binance.com/api/v3/ticker/24hr');
            const data = await res.json();
            let seen = new Set();
            let filtered = [];
            for(let coin of data){
                if(filtered.length>=1000) break;
                const base = coin.symbol.replace(/USDT|BUSD|USDC/g,'');
                const candidates = [base+'USDT', base+'BUSD', base+'USDC'];
                for(let sym of candidates){
                    const found = data.find(c=>c.symbol===sym && Number(c.lastPrice)>0 && Number(c.quoteVolume)>0);
                    if(found && !seen.has(sym)){
                        filtered.push(found);
                        seen.add(sym);
                        break;
                    }
                }
            }
            setCoinsData(filtered.slice(0,1000));
            setCurrentSymbol(filtered.length>0 ? filtered[0].symbol : null);
        } catch(err){ console.error(err); }
    }

    async function loadCoinHistory(symbol, period='1m'){
        const end = new Date();
        const start = new Date();

        switch(period){
            case '1d': start.setDate(end.getDate()-1); break;
            case '1w': start.setDate(end.getDate()-7); break;
            case '1m': start.setMonth(end.getMonth()-1); break;
            case '1y': start.setFullYear(end.getFullYear()-1); break;
            case '5y': start.setFullYear(end.getFullYear()-5); break;
            case '10y': start.setFullYear(end.getFullYear()-10); break;
        }

        const startTs = start.getTime();
        const endTs = end.getTime();
        const interval = period==='1d' ? '1h' : '1d';
        const params = new URLSearchParams({
            symbol: symbol,
            interval: interval,
            startTime: startTs,
            endTime: endTs,
            limit:1000
        });

        try{
            const res = await fetch(`https://api.binance.com/api/v3/klines?${params}`);
            const data = await res.json();
            const labels = data.map(d=>new Date(d[0]).toLocaleDateString());
            const prices = data.map(d=>Number(d[4]));
            const volumes = data.map(d=>Number(d[5]));
            const changes = data.map(d=>((d[4]-d[1])/d[1]*100).toFixed(2));
            drawCharts(labels, prices, volumes, changes);
        }catch(e){console.error(e);}
    }

    function drawCharts(labels, prices, volumes, changes){
        if(priceChartRef.current){
            if(window.priceChartInstance) window.priceChartInstance.destroy();
            window.priceChartInstance = new Chart(priceChartRef.current,{
                type:'line',
                data:{labels, datasets:[{label:'Price', data:prices, borderColor:'#ec4899', backgroundColor:'rgba(236,72,153,0.2)', tension:0.2}]},
                options:{scales:{x:{ticks:{color:'white'}},y:{ticks:{color:'white'}}},plugins:{legend:{labels:{color:'white'}}}}
            });
        }
        if(volumeChartRef.current){
            if(window.volumeChartInstance) window.volumeChartInstance.destroy();
            window.volumeChartInstance = new Chart(volumeChartRef.current,{
                type:'bar',
                data:{labels, datasets:[{label:'Volume', data:volumes, backgroundColor:'#8b5cf6'}]},
                options:{scales:{x:{ticks:{color:'white'}},y:{ticks:{color:'white'}}},plugins:{legend:{labels:{color:'white'}}}}
            });
        }
        if(changeChartRef.current){
            if(window.changeChartInstance) window.changeChartInstance.destroy();
            window.changeChartInstance = new Chart(changeChartRef.current,{
                type:'line',
                data:{labels, datasets:[{label:'24h Change %', data:changes, borderColor:'#3b82f6', backgroundColor:'rgba(59,130,246,0.2)', tension:0.2}]},
                options:{scales:{x:{ticks:{color:'white'}},y:{ticks:{color:'white'}}},plugins:{legend:{labels:{color:'white'}}}}
            });
        }
    }

    const filteredCoins = coinsData.filter(c => c.symbol.toLowerCase().includes(searchQuery.toLowerCase()));
    const start = (currentPage-1)*perPage;
    const end = start+perPage;
    const pageCoins = filteredCoins.slice(start,end);

    return (
        <div className="section card">
            <h2>Crypto Market Details (1000 Coins)</h2>
            {selectedCoinName && (
                <div style={{marginTop:'0.5rem', fontSize:'1.2rem', color:'#ffffff'}}>
                    Selected Coin: {selectedCoinName}
                </div>
            )}

            {/* PERIOD BUTTONS */}
           <div style={{display:'flex', gap:'0.5rem', justifyContent:'flex-end', marginBottom:'1rem'}}>
                {periods.map(p=>(
                    <button key={p}
                            style={{
                                padding:'0.4rem 0.8rem',
                                borderRadius:'6px',
                                background: currentPeriod===p ? '#7948ec' : 'rgba(255,255,255,0.1)',
                                color:'white',
                                cursor:'pointer'
                            }}
                            onClick={()=>setCurrentPeriod(p)}
                    >
                        {p}
                    </button>
                ))}
            </div>



            {/* CHARTS */}

          <div className="chart-card">
                <canvas ref={priceChartRef} width="350" height="180"></canvas>
                <canvas ref={volumeChartRef} width="350" height="180"></canvas>
                <canvas ref={changeChartRef} width="350" height="180"></canvas>
            </div>

            {/* MOVED ACTION BUTTONS – INLINE ABOVE FILTER */}
            {/* ACTION BUTTONS – SAME SIZE, SPACE EVENLY */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-evenly',
                    alignItems: 'center',
                    margin: '1rem 0'
                }}
            >
                <button
                    onClick={() => navigate('/technical-analysis/')}
                    style={{
                        width: '220px',
                        padding: '8px 0',
                        background: '#6915fa',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    Technical Analysis - all coins
                </button>

                <button
                    onClick={() => navigate('/lstm')}
                    style={{
                        width: '220px',
                        padding: '8px 0',
                        background: '#6915fa',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    LSTM - all coins
                </button>

                <button
                    onClick={() => navigate('/onchain-analysis/')}
                    style={{
                        width: '220px',
                        padding: '8px 0',
                        background: '#6915fa',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    On-Chain - all coins
                </button>
                <button
                    onClick={() => navigate('/sentiment')}
                    style={{
                        width: '220px',
                        padding: '8px 0',
                        background: '#6915fa',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    Sentiment analysis - all coins
                </button>
            </div>




            {/* SEARCH INPUT */}
            <input
                type="text"
                placeholder="Search coin..."
                value={searchQuery}
                onChange={e=>{setSearchQuery(e.target.value); setCurrentPage(1);}}
                style={{width:'1370px', padding:'0.8rem', borderRadius:'6px', margin:'1rem 0', background:'#1a1a1a', border:'none', color:'white'}}
            />

            <table>
                <thead style={{color:'#ccc'}}>
                <tr><th>#</th><th>Name</th><th>Price</th><th>24h Change</th><th>Volume</th><th> Historic Data</th><th>Favorite</th></tr>
                </thead>
                <tbody>
                {pageCoins.map((c,i)=>(
                    //<tr key={c.symbol} onClick={()=>setCurrentSymbol(c.symbol)}>
                    <tr
                        key={c.symbol}
                        onClick={() => {
                            setSelectedCoinName(c.symbol);
                            setCurrentSymbol(c.symbol);
                        }}
                    >


                    <td>{start+i+1}</td>
                        <td>{c.symbol}</td>
                        <td>${Number(c.lastPrice).toLocaleString()}</td>
                        <td style={{color: Number(c.priceChangePercent)>=0 ? '#4ade80':'#f87171'}}>{Number(c.priceChangePercent).toFixed(2)}%</td>
                        <td>${Number(c.quoteVolume).toLocaleString()}</td>
                        <td><button
                            //onClick={() => navigate(`/history/${c.symbol}`)}
                            onClick={() => {
                                const baseSymbol = c.symbol.replace(/USDT|BUSD|USDC/g,'');
                                navigate(`/history/${baseSymbol}`);
                            }}
                            style={{
                                margin: "7px",
                                padding: "5px 15px",
                                background: "#4f46e5",
                                border: "none",
                                borderRadius: "8px",
                                color: "white",
                                cursor: "pointer"
                            }}
                        >
                            Check History
                        </button>
                        </td>


                        {/* НОВО копче Technical Analysis

                       <td> <button
                            onClick={(e) => {
                                e.stopPropagation();
                                //const baseSymbol = c.symbol.replace(/USDT|BUSD|USDC/g,'');
                                navigate(`/technical-analysis/`);

                            }}
                            style={{
                                margin: "7px",
                                padding: "5px 15px",
                                background: "#4f46e5",
                                border: "none",
                                borderRadius: "8px",
                                color: "white",
                                cursor: "pointer"
                            }}
                        >
                            Technical Analysis
                        </button>
                    </td>
                        <td> <button
                            onClick={(e) => {
                                e.stopPropagation();
                                //const baseSymbol = c.symbol.replace(/USDT|BUSD|USDC/g,'');
                                navigate(`/lstm`);

                            }}
                            style={{
                                margin: "7px",
                                padding: "5px 15px",
                                background: "#4f46e5",
                                border: "none",
                                borderRadius: "8px",
                                color: "white",
                                cursor: "pointer"
                            }}
                        >
                            LSTM
                        </button>
                        </td>
                        <td> <button
                            onClick={(e) => {
                                e.stopPropagation(); // спречува селекција на редот
                                //const baseSymbol = c.symbol.replace(/USDT|BUSD|USDC/g,'');
                                navigate(`/onchain-analysis/`);

                            }}
                            style={{
                                margin: "7px",
                                padding: "5px 15px",
                                background: "#4f46e5",
                                border: "none",
                                borderRadius: "8px",
                                color: "white",
                                cursor: "pointer"
                            }}
                        >
                            On-Chain
                        </button>
                        </td>
                        */}
                        <td>
                            <button className="star-btn" onClick={(e)=>{e.stopPropagation(); toggleWatchlist(c.symbol);}}>
                                {watchlist.find(w=>w.symbol===c.symbol)?'★':'☆'}
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>


            {/* PAGINATION */}
           <div className="pagination">
                <button onClick={()=>setCurrentPage(prev=>Math.max(prev-1,1))} disabled={currentPage===1}>Previous</button>
                <span style={{margin:'0 10px'}}>Page: {currentPage}</span>
                <button onClick={()=>setCurrentPage(prev=>prev+1)} disabled={pageCoins.length<perPage}>Next</button>
            </div>
        </div>
    );
}



