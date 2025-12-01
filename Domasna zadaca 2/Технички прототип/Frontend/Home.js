import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div>
            <h1>Buy,Sell and Accept Cryptocurrency with ease</h1>
            <Link to="/list">See list</Link>
        </div>
    );
};

export default Home;