import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Home from './Home';
import CryptoDetails from './CryptoDetails';
import CoinHistory from './CoinHistory';
import Profile from './Profile';
import Watchlist from './Watchlist';
import TechnicalAnalysis from './TechnicalAnalysis';
import OnChain from './On-Chain';
import LSTM from './LSTM';
import Sentiment from './Sentiment'

function Header() {
    const navigate = useNavigate();
    return (
        <header>
            <div className="logo"><div>₿</div>CryptoNexus</div>
            <nav>
                <button onClick={() => navigate('/')}>Home</button>
                <button onClick={() => navigate('/details')}>Crypto Details</button>
                <button onClick={() => navigate('/profile')}>Profile</button>
                <button onClick={() => navigate('/watchlist')}>Watchlist</button>
            </nav>
        </header>
    );
}

function AppContent() {
    const [watchlist, setWatchlist] = React.useState([]);
    return (
        <>
            <Header />
            <div className="blur-circle purple" style={{top:'-150px', left:'-150px', width:'500px', height:'500px'}}></div>
            <div className="blur-circle pink" style={{top:'25%', right:'-200px', width:'500px', height:'500px'}}></div>
            <div className="blur-circle blue" style={{bottom:'-200px', left:'25%', width:'500px', height:'500px'}}></div>

            <main>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/details" element={<CryptoDetails watchlist={watchlist} setWatchlist={setWatchlist} />} />
                    <Route path="/history/:symbol" element={<CoinHistory />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/watchlist" element={<Watchlist watchlist={watchlist} />}  />
                    <Route path="/technical-analysis/" element={<TechnicalAnalysis />} />
                    <Route path="/onchain-analysis/" element={<OnChain />} />
                    <Route path="/lstm" element={<LSTM />} />
                    <Route path="/sentiment" element={<Sentiment />} />
                </Routes>
            </main>

            <footer>© 2025 CryptoNexus</footer>
        </>
    );
}

export default function App() {
    return (
        <Router>
            <AppContent />
        </Router>
    );
}
