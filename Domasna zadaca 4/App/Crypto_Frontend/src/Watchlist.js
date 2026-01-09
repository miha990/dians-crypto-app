import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

export default function Watchlist({ watchlist = [] }) {
    const [currentSymbol, setCurrentSymbol] = useState(null);
    const [currentPeriod, setCurrentPeriod] = useState('1m');

    const priceChartRef = useRef(null);
    const volumeChartRef = useRef(null);
    const changeChartRef = useRef(null);

    const periods = ['1d','1w','1m','1y','5y','10y'];

    useEffect(() => {
        if(currentSymbol) loadCoinHistory(currentSymbol, currentPeriod);
    }, [currentSymbol, currentPeriod, watchlist]);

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
        }catch(e){ console.error(e);}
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

    return (
        <div className="section card">
            {watchlist.length===0 ? <h2>Your Watchlist is empty.</h2> : (
                <>
                    <div style={{display:'flex', justifyContent:'flex-end', gap:'0.5rem', marginBottom:'1rem'}}>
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

                    <div className="chart-card">
                        <canvas ref={priceChartRef} width="350" height="180"></canvas>
                        <canvas ref={volumeChartRef} width="350" height="180"></canvas>
                        <canvas ref={changeChartRef} width="350" height="180"></canvas>
                    </div>

                    <table>
                        <thead style={{color:'#ccc'}}>
                        <tr><th>#</th><th>Name</th><th>Price</th><th>24h Change</th><th>Volume</th></tr>
                        </thead>
                        <tbody>
                        {watchlist.map((c,i)=>(
                            <tr key={c.symbol}
                                style={{backgroundColor: currentSymbol===c.symbol ? 'rgba(120,72,236,0.3)' : 'transparent'}}
                                onClick={()=>setCurrentSymbol(c.symbol)}
                            >
                                <td>{i+1}</td>
                                <td>{c.symbol}</td>
                                <td>${Number(c.lastPrice).toLocaleString()}</td>
                                <td style={{color: Number(c.priceChangePercent)>=0 ? '#4ade80':'#f87171'}}>{Number(c.priceChangePercent).toFixed(2)}%</td>
                                <td>${Number(c.quoteVolume).toLocaleString()}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );
}
