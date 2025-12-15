import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

export default function Profile() {
    const portfolioRef = useRef(null);
    const tradesRef = useRef(null);
    const portfolioChartRef = useRef(null);
    const tradesChartRef = useRef(null);

    useEffect(() => {
        // Уништи постоечки Charts ако има
        if (portfolioChartRef.current) portfolioChartRef.current.destroy();
        if (tradesChartRef.current) tradesChartRef.current.destroy();

        // Креирај нови Charts
        if (portfolioRef.current) {
            portfolioChartRef.current = new Chart(portfolioRef.current, {
                type: 'pie',
                data: {
                    labels: ['Bitcoin', 'Ethereum', 'Solana', 'Others'],
                    datasets: [{
                        data: [45, 30, 15, 10],
                        backgroundColor: ['#ec4899', '#d946ef', '#a855f7', '#c084fc']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'bottom', labels: { color: 'white' } }
                    }
                }
            });
        }

        if (tradesRef.current) {
            tradesChartRef.current = new Chart(tradesRef.current, {
                type: 'bar',
                data: {
                    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
                    datasets: [{
                        label: 'Trades',
                        data: [12,19,25,18,32,28,22,31,26,29,34,30],
                        backgroundColor: '#ec4899'
                    }]
                },
                options: {
                    scales: {
                        x: { ticks: { color: 'white' } },
                        y: { ticks: { color: 'white' } }
                    },
                    plugins: { legend: { labels: { color: 'white' } } }
                }
            });
        }

        // Cleanup функција: уништи Charts кога компонента ќе се демонтира
        return () => {
            if (portfolioChartRef.current) portfolioChartRef.current.destroy();
            if (tradesChartRef.current) tradesChartRef.current.destroy();
        };
    }, []);

    return (
        <div className="section card">
            <div className="profile-header">
                <div className="avatar">MK</div>
                <h2>Mihaela Kovchegarska</h2>
                <p>Premium Member · Verified Trader</p>
            </div>
            <div className="grid-3x2">
                <div>Email:<br/>mk@email.com</div>
                <div>Username:<br/>_Mihaela_</div>
                <div>Country:<br/>Macedonia</div>
                <div>Member Since:<br/>2023</div>
                <div>Balance:<br/>345 BTC</div>
                <div>Trades Total:<br/>1245</div>
            </div>
            <div className="chart-card">
                <canvas ref={portfolioRef} width="180" height="180"></canvas>
                <canvas ref={tradesRef} width="180" height="180"></canvas>
            </div>
        </div>
    );
}

