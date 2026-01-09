import React from "react";

function BlurBackground() {
    return (
        <>
            <div className="blur-circle purple" style={{top:"-150px", left:"-150px", width:"500px", height:"500px"}}></div>
            <div className="blur-circle pink" style={{top:"25%", right:"-200px", width:"500px", height:"500px"}}></div>
            <div className="blur-circle blue" style={{bottom:"-200px", left:"25%", width:"500px", height:"500px"}}></div>
        </>
    );
}

export default BlurBackground;
