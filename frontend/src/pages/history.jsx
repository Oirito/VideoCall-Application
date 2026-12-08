import React, { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom';
import withAuth from '../utils/withAuth';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import VideoCallRoundedIcon from '@mui/icons-material/VideoCallRounded';
import HistoryIcon from '@mui/icons-material/History';
import "../App.css";

function History() {
    const { getHistoryOfUser, deleteHistoryItem, clearUserHistory } = useContext(AuthContext);

    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toastMessage, setToastMessage] = useState("");

    const routeTo = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const history = await getHistoryOfUser();
                setMeetings(Array.isArray(history) ? history : []);
            } catch {
                setToastMessage("Could not load meeting history.");
            } finally {
                setLoading(false);
            }
        }

        fetchHistory();
    }, [])

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();
        const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return `${day}/${month}/${year} • ${time}`;
    }

    const handleDelete = async (meeting) => {
        await deleteHistoryItem(meeting);
        setMeetings((prev) =>
            prev.filter((item) => {
                if (meeting._id && item._id) return item._id !== meeting._id;
                return !(item.meetingCode === meeting.meetingCode && item.date === meeting.date);
            })
        );
        setToastMessage(`Removed meeting "${meeting.meetingCode}" from history.`);
    };

    const handleClearAll = async () => {
        await clearUserHistory(meetings);
        setMeetings([]);
        setToastMessage("Cleared all meeting history.");
    };

    return (
        <div className="historyPageWrapper">
            <header className="historyHeader">
                <div className="historyTitleGroup">
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBackIcon />}
                        onClick={() => routeTo("/home")}
                        className="homeNavBtn"
                    >
                        Back to Home
                    </Button>
                    <div className="historyHeading">
                        <HistoryIcon sx={{ color: '#FF9839', fontSize: 28 }} />
                        <h2>Meeting History</h2>
                        <span className="historyCount">{meetings.length}</span>
                    </div>
                </div>

                {meetings.length > 0 && (
                    <Button
                        variant="outlined"
                        color="error"
                        startIcon={<DeleteSweepIcon />}
                        onClick={handleClearAll}
                        className="clearHistoryBtn"
                    >
                        Clear All
                    </Button>
                )}
            </header>

            <main className="historyContent">
                {loading ? (
                    <div className="historyEmptyCard">
                        <Typography color="rgba(255,255,255,0.7)">Loading meeting history...</Typography>
                    </div>
                ) : meetings.length > 0 ? (
                    <div className="historyGrid">
                        {meetings.map((e, i) => (
                            <Card key={e._id || `${e.meetingCode}-${i}`} className="historyCard" variant="outlined">
                                <CardContent sx={{ pb: 1 }}>
                                    <Typography className="historyCodeLabel">
                                        Meeting Code
                                    </Typography>
                                    <Typography className="historyCodeValue">
                                        {e.meetingCode}
                                    </Typography>
                                    <Typography className="historyDateText">
                                        {formatDate(e.date)}
                                    </Typography>
                                </CardContent>

                                <CardActions className="historyCardActions">
                                    <Button
                                        size="small"
                                        variant="contained"
                                        startIcon={<VideoCallRoundedIcon />}
                                        onClick={() => routeTo(`/${e.meetingCode}`)}
                                        className="rejoinBtn"
                                    >
                                        Rejoin
                                    </Button>

                                    <IconButton
                                        aria-label={`Delete meeting ${e.meetingCode}`}
                                        onClick={() => handleDelete(e)}
                                        className="deleteHistoryIconBtn"
                                    >
                                        <DeleteOutlineRoundedIcon />
                                    </IconButton>
                                </CardActions>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="historyEmptyCard">
                        <HistoryIcon sx={{ fontSize: 48, color: 'rgba(255, 152, 57, 0.6)', mb: 1.5 }} />
                        <h3>No meetings yet</h3>
                        <p>Meetings you join or create will appear here so you can easily rejoin or remove them.</p>
                        <Button
                            variant="contained"
                            onClick={() => routeTo("/home")}
                            className="joinMeetBtn"
                            sx={{ mt: 2 }}
                        >
                            Go to Home
                        </Button>
                    </div>
                )}
            </main>

            <Snackbar
                open={Boolean(toastMessage)}
                autoHideDuration={3000}
                onClose={() => setToastMessage("")}
                message={toastMessage}
            />
        </div>
    )
}

export default withAuth(History);
