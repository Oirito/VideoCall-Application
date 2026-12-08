import React from 'react'
import "../App.css"
import { useNavigate } from 'react-router-dom'
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

export default function LandingPage() {
  const router = useNavigate();
  const isLoggedIn = Boolean(sessionStorage.getItem("token"));

  const joinAsGuest = () => {
    const guestCode = Math.random().toString(36).substring(2, 8);
    router(`/${guestCode}`);
  };

  return (
    <div
      className="landingPageContainer"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(4, 8, 36, 0.92) 0%, rgba(11, 18, 56, 0.84) 55%, rgba(4, 8, 36, 0.95) 100%), url("${process.env.PUBLIC_URL}/background.png")`,
      }}
    >
      <nav className="landingNav">
        <div className='navHeader' onClick={() => router("/")}>
          <VideocamRoundedIcon className="brandIcon" />
          <h2>Apna Video Call</h2>
        </div>

        <div className='navlist'>
          <button type="button" className="navTextBtn" onClick={joinAsGuest}>
            Join as Guest
          </button>
          {!isLoggedIn && (
            <button type="button" className="navTextBtn" onClick={() => router("/auth?mode=register")}>
              Register
            </button>
          )}
          <button
            type="button"
            className="navPrimaryBtn"
            onClick={() => router(isLoggedIn ? "/home" : "/auth")}
          >
            {isLoggedIn ? "Go to Home" : "Login"}
          </button>
        </div>
      </nav>

      <div className='landingMainContainer'>
        <div className="landingHeroContent">
          <div className="heroBadge">HD Video • Instant Chat • Screen Share</div>
          <h1>
            <span>Connect</span> with your loved ones
          </h1>
          <p className="heroSubtitle">
            Cover any distance with crystal-clear video calls, instant room links, and real-time chat — right in your browser.
          </p>

          <div className="heroActions">
            <button
              type="button"
              className="heroPrimaryCta"
              onClick={() => router(isLoggedIn ? "/home" : "/auth")}
            >
              <span>{isLoggedIn ? "Open Dashboard" : "Get Started"}</span>
              <ArrowForwardRoundedIcon />
            </button>

            <button
              type="button"
              className="heroSecondaryCta"
              onClick={joinAsGuest}
            >
              Join as Guest
            </button>
          </div>
        </div>

        <div className="landingHeroVisual">
          <div className="visualGlow" />
          <img src="/mobile.png" alt="Apna Video Call preview" />
        </div>
      </div>
    </div>
  )
}
