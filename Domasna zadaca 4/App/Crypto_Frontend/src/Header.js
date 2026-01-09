import React from "react";

function Header({ showPage }) {
    return (
        <header>
            <div className="logo"><div>₿</div>CryptoNexus</div>
            <nav>
                <button onClick={() => showPage("home")}>Home</button>
                <button onClick={() => showPage("details")}>Crypto Details</button>
                <button onClick={() => showPage("profile")}>Profile</button>
                <button onClick={() => showPage("watchlist")}>Watchlist</button>
            </nav>
        </header>
    );
}

export default Header;
