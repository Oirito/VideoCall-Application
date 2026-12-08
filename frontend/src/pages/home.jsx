import React, { useContext, useState } from 'react'
import withAuth from '../utils/withAuth'
import { useNavigate } from 'react-router-dom'
import "../App.css";
import { Button, TextField } from '@mui/material';
import RestoreIcon from '@mui/icons-material/Restore';
import LogoutIcon from '@mui/icons-material/Logout';
import VideoCallRoundedIcon from '@mui/icons-material/VideoCallRounded';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import { AuthContext } from '../contexts/AuthContext';

function HomeComponent() {
    let navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");
    const [codeError, setCodeError] = useState("");

    const { addToUserHistory } = useContext(AuthContext);

    const handleJoinVideoCall = async (e) => {
        if (e) e.preventDefault();
        const trimmedCode = meetingCode.trim();
        if (!trimmedCode) {
            setCodeError("Please enter a meeting code or create a new meeting.");
            return;
        }
        setCodeError("");
        try {
            await addToUserHistory(trimmedCode);
        } catch (err) {
            console.log(err);
        }
        navigate(`/${trimmedCode}`);
    };

    const handleCreateNewMeeting = async () => {
        const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        try {
            await addToUserHistory(newCode);
        } catch (err) {
            console.log(err);
        }
        navigate(`/${newCode}`);
    };

    const handleLogout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("username");
        navigate("/auth");
    };

    return (
        <div className="homePageWrapper">
            <header className="navBar">
                <div className="navBrand" onClick={() => navigate("/home")}>
                    <VideocamRoundedIcon className="brandIcon" />
                    <h2>Apna Video Call</h2>
                </div>

                <div className="navActions">
                    <Button
                        variant="outlined"
                        startIcon={<RestoreIcon />}
                        onClick={() => navigate("/history")}
                        className="homeNavBtn"
                    >
                        History
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<LogoutIcon />}
                        onClick={handleLogout}
                        className="homeLogoutBtn"
                    >
                        Logout
                    </Button>
                </div>
            </header>

            <main className="meetContainer">
                <div className="leftPanel">
                    <div className="homeCard">
                        <span className="homePill">Instant Video Conferencing</span>
                        <h2>Providing Quality Video Calls Just Like Quality Education</h2>
                        <p className="homeSubtitle">
                            Enter an existing meeting code to jump right in, or spin up a fresh meeting room with one click.
                        </p>

                        <form className="joinForm" onSubmit={handleJoinVideoCall}>
                            <TextField
                                fullWidth
                                value={meetingCode}
                                onChange={(e) => {
                                    setMeetingCode(e.target.value);
                                    if (codeError) setCodeError("");
                                }}
                                id="meeting-code-input"
                                label="Enter Meeting Code"
                                variant="outlined"
                                error={Boolean(codeError)}
                                helperText={codeError}
                                className="meetingCodeInput"
                            />
                            <div className="homeCtaGroup">
                                <Button
                                    type="submit"
                                    variant="contained"
                                    startIcon={<LoginRoundedIcon />}
                                    className="joinMeetBtn"
                                >
                                    Join Meeting
                                </Button>
                                <Button
                                    type="button"
                                    variant="outlined"
                                    startIcon={<VideoCallRoundedIcon />}
                                    onClick={handleCreateNewMeeting}
                                    className="newMeetBtn"
                                >
                                    New Meeting
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className='rightPanel'>
                    <div className="homeImageCard">
                        <img src="/logo3.png" alt="Video meeting illustration" />
                    </div>
                </div>
            </main>
        </div>
    )
}

export default withAuth(HomeComponent)
