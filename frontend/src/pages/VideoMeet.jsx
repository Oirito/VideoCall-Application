import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import io from "socket.io-client";
import { Badge, IconButton, TextField } from '@mui/material';
import { Button } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff'
import styles from "../styles/videoComponent.module.css";
import CallEndIcon from '@mui/icons-material/CallEnd'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare'
import ChatIcon from '@mui/icons-material/Chat'
import server from '../environment';

const server_url = server;

var connections = {};
//stun severs
/*

*/
const peerConfigConnections = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
}

export default function VideoMeetComponent() {

    const navigate = useNavigate();

    var socketRef = useRef();
    let socketIdRef = useRef();

    let localVideoref = useRef();
    const activeStreamsRef = useRef(new Set());
    const audioContextsRef = useRef(new Set());
    const sessionIdRef = useRef(0);
    const isLeavingRef = useRef(false);

    let [videoAvailable, setVideoAvailable] = useState(true);

    let [audioAvailable, setAudioAvailable] = useState(true);

    let [video, setVideo] = useState();

    let [audio, setAudio] = useState();

    let [screen, setScreen] = useState();

    let [showModal, setModal] = useState(true);

    let [screenAvailable, setScreenAvailable] = useState();

    let [messages, setMessages] = useState([])

    let [message, setMessage] = useState("");

    let [newMessages, setNewMessages] = useState(3);

    let [askForUsername, setAskForUsername] = useState(true);

    let [username, setUsername] = useState("");

    const videoRef = useRef([])

    let [videos, setVideos] = useState([])

    // TODO
    // if(isChrome() === false) {


    // }

    const stopStream = (stream) => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    };

    const registerStream = (stream) => {
        if (isLeavingRef.current) {
            stopStream(stream);
            return false;
        }
        activeStreamsRef.current.add(stream);
        return true;
    };

    const leaveMeetingCleanup = () => {
        isLeavingRef.current = true;
        sessionIdRef.current += 1;
        activeStreamsRef.current.forEach(stopStream);
        activeStreamsRef.current.clear();
        stopStream(window.localStream);
        window.localStream = null;

        if (localVideoref.current) {
            localVideoref.current.srcObject = null;
        }

        audioContextsRef.current.forEach(context => {
            if (context.state !== "closed") {
                context.close().catch(error => console.error("Could not close audio context:", error));
            }
        });
        audioContextsRef.current.clear();

        for (let id in connections) {
            try {
                connections[id].close();
            } catch (e) { }
            delete connections[id];
        }

        if (socketRef.current) {
            try {
                socketRef.current.disconnect();
            } catch (e) { }
            socketRef.current = null;
        }

        videoRef.current = [];
    };

    useEffect(() => {
        console.log("HELLO")
        isLeavingRef.current = false;
        const sessionId = ++sessionIdRef.current;
        getPermissions(sessionId);

        const handleLeave = () => {
            leaveMeetingCleanup();
        };

        window.addEventListener('popstate', handleLeave);
        window.addEventListener('beforeunload', handleLeave);

        return () => {
            window.removeEventListener('popstate', handleLeave);
            window.removeEventListener('beforeunload', handleLeave);
            leaveMeetingCleanup();
        };
    }, [])

    let getDislayMedia = () => {
        if (screen && !isLeavingRef.current) {
            if (navigator.mediaDevices.getDisplayMedia) {
                const sessionId = sessionIdRef.current;
                navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
                    .then(stream => {
                        if (sessionId !== sessionIdRef.current || !registerStream(stream)) {
                            stopStream(stream);
                            return;
                        }
                        getDislayMediaSuccess(stream);
                    })
                    .then((stream) => { })
                    .catch((e) => {
                        if (sessionId === sessionIdRef.current) console.log(e);
                    })
            }
        }
    }

    const getPermissions = async (sessionId) => {
        let hasVideo = false;
        let hasAudio = false;

        try {
            const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
            if (sessionId !== sessionIdRef.current) {
                stopStream(videoPermission);
                return;
            }
            hasVideo = true;
            stopStream(videoPermission);
            console.log('Video permission granted');
        } catch (error) {
            if (sessionId !== sessionIdRef.current) return;
            hasVideo = false;
            console.log('Video permission denied');
        }
        setVideoAvailable(hasVideo);

        try {
            const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (sessionId !== sessionIdRef.current) {
                stopStream(audioPermission);
                return;
            }
            hasAudio = true;
            stopStream(audioPermission);
            console.log('Audio permission granted');
        } catch (error) {
            if (sessionId !== sessionIdRef.current) return;
            hasAudio = false;
            console.log('Audio permission denied');
        }
        setAudioAvailable(hasAudio);

        if (navigator.mediaDevices.getDisplayMedia) {
            setScreenAvailable(true);
        } else {
            setScreenAvailable(false);
        }

        if (hasVideo || hasAudio) {
            try {
                const userMediaStream = await navigator.mediaDevices.getUserMedia({ video: hasVideo, audio: hasAudio });
                if (sessionId !== sessionIdRef.current || !registerStream(userMediaStream)) {
                    stopStream(userMediaStream);
                    return;
                }
                if (userMediaStream) {
                    window.localStream = userMediaStream;
                    if (localVideoref.current) {
                        localVideoref.current.srcObject = userMediaStream;
                    }
                }
            } catch (error) {
                if (sessionId === sessionIdRef.current) console.log(error);
            }
        }
    };

    useEffect(() => {
        if (video !== undefined && audio !== undefined) {
            getUserMedia();
            console.log("SET STATE HAS ", video, audio);

        }


    }, [video, audio])
    let getMedia = () => {
        setVideo(videoAvailable);
        setAudio(audioAvailable);
        connectToSocketServer();

    }




    let syncStreamWithPeers = (stream) => {
        const videoTrack = stream.getVideoTracks()[0] || null;
        const audioTrack = stream.getAudioTracks()[0] || null;

        for (let id in connections) {
            if (id === socketIdRef.current) continue;

            const senders = connections[id].getSenders ? connections[id].getSenders() : [];
            const videoSender = senders.find(s => (s.track && s.track.kind === 'video') || (!s.track && s.dtmf === null));
            const audioSender = senders.find(s => (s.track && s.track.kind === 'audio') || (!s.track && s.dtmf !== null));

            if (videoSender || audioSender) {
                if (videoSender && videoTrack) {
                    videoSender.replaceTrack(videoTrack).catch(e => console.log(e));
                }
                if (audioSender && audioTrack) {
                    audioSender.replaceTrack(audioTrack).catch(e => console.log(e));
                }
            } else {
                connections[id].addStream(stream);
                connections[id].createOffer().then((description) => {
                    connections[id].setLocalDescription(description)
                        .then(() => {
                            socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }));
                        })
                        .catch(e => console.log(e));
                });
            }
        }
    }

    let getUserMediaSuccess = (stream) => {
        if (isLeavingRef.current) {
            stopStream(stream);
            return;
        }

        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        const tracks = [];
        if (stream.getVideoTracks().length > 0) {
            tracks.push(stream.getVideoTracks()[0]);
        } else {
            tracks.push(black());
        }
        if (stream.getAudioTracks().length > 0) {
            tracks.push(stream.getAudioTracks()[0]);
        } else {
            tracks.push(silence());
        }

        const normalizedStream = new MediaStream(tracks);
        registerStream(normalizedStream);
        window.localStream = normalizedStream;
        if (localVideoref.current) {
            localVideoref.current.srcObject = normalizedStream;
        }

        syncStreamWithPeers(normalizedStream);

        stream.getTracks().forEach(track => track.onended = () => {
            setVideo(false);
            setAudio(false);

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            if (localVideoref.current) {
                localVideoref.current.srcObject = window.localStream
            }

            syncStreamWithPeers(window.localStream);
        })
    }

    let getUserMedia = () => {
        if (isLeavingRef.current) return;
        const wantVideo = Boolean(video && videoAvailable);
        const wantAudio = Boolean(audio && audioAvailable);

        if (wantVideo || wantAudio) {
            const sessionId = sessionIdRef.current;
            navigator.mediaDevices.getUserMedia({ video: wantVideo, audio: wantAudio })
                .then(stream => {
                    if (sessionId !== sessionIdRef.current || !registerStream(stream)) {
                        stopStream(stream);
                        return;
                    }
                    getUserMediaSuccess(stream);
                })
                .catch((e) => {
                    if (sessionId === sessionIdRef.current) console.log(e);
                })
        } else {
            try {
                if (window.localStream) {
                    window.localStream.getTracks().forEach(track => track.stop());
                }
                if (localVideoref.current && localVideoref.current.srcObject) {
                    localVideoref.current.srcObject.getTracks().forEach(track => track.stop());
                }
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            if (localVideoref.current) {
                localVideoref.current.srcObject = window.localStream;
            }
            syncStreamWithPeers(window.localStream);
        }
    }





    let getDislayMediaSuccess = (stream) => {
        if (isLeavingRef.current) {
            stopStream(stream);
            return;
        }

        console.log("HERE")
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        window.localStream = stream
        localVideoref.current.srcObject = stream

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            connections[id].addStream(window.localStream)

            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setScreen(false)

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            localVideoref.current.srcObject = window.localStream

            getUserMedia()

        })
    }

    let gotMessageFromServer = (fromId, message) => {
        var signal = JSON.parse(message)

        if (fromId !== socketIdRef.current) {
            if (signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }))
                            }).catch(e => console.log(e))
                        }).catch(e => console.log(e))
                    }
                }).catch(e => console.log(e))
            }

            if (signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e))
            }
        }
    }




    let connectToSocketServer = () => {
        socketRef.current = io.connect(server_url, { secure: false })

        socketRef.current.on('signal', gotMessageFromServer)

        socketRef.current.on('connect', () => {
            socketRef.current.emit('join-call', window.location.href)
            socketIdRef.current = socketRef.current.id

            socketRef.current.on('chat-message', addMessage)

            socketRef.current.on('user-left', (id) => {
                if (connections[id]) {
                    connections[id].close();
                    delete connections[id];
                }
                setVideos((videos) => {
                    const updatedVideos = videos.filter((video) => video.socketId !== id);
                    videoRef.current = updatedVideos;
                    return updatedVideos;
                })
            })

            socketRef.current.on('user-joined', (id, clients) => {
                clients.forEach((socketListId) => {
                    if (socketListId === socketIdRef.current || connections[socketListId]) return;

                    connections[socketListId] = new RTCPeerConnection(peerConfigConnections)
                    // Wait for their ice candidate       
                    connections[socketListId].onicecandidate = function (event) {
                        if (event.candidate != null) {
                            socketRef.current.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }))
                        }
                    }

                    // Wait for their video stream
                    connections[socketListId].onaddstream = (event) => {
                        console.log("BEFORE:", videoRef.current);
                        console.log("FINDING ID: ", socketListId);

                        setVideos(videos => {
                            const exists = videos.some(video => video.socketId === socketListId);
                            const updatedVideos = exists
                                ? videos.map(video =>
                                    video.socketId === socketListId ? { ...video, stream: event.stream } : video
                                )
                                : [
                                    ...videos,
                                    {
                                        socketId: socketListId,
                                        stream: event.stream,
                                        autoplay: true,
                                        playsinline: true
                                    }
                                ];
                            videoRef.current = updatedVideos;
                            return updatedVideos;
                        });
                    };


                    // Add the local video stream
                    if (window.localStream !== undefined && window.localStream !== null) {
                        connections[socketListId].addStream(window.localStream)
                    } else {
                        let blackSilence = (...args) => new MediaStream([black(...args), silence()])
                        window.localStream = blackSilence()
                        connections[socketListId].addStream(window.localStream)
                    }
                })

                if (id === socketIdRef.current) {
                    for (let id2 in connections) {
                        if (id2 === socketIdRef.current) continue

                        try {
                            connections[id2].addStream(window.localStream)
                        } catch (e) { }

                        connections[id2].createOffer().then((description) => {
                            connections[id2].setLocalDescription(description)
                                .then(() => {
                                    socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
                                })
                                .catch(e => console.log(e))
                        })
                    }
                }
            })
        })
    }

    let silence = () => {
        let ctx = new AudioContext()
        audioContextsRef.current.add(ctx);
        let oscillator = ctx.createOscillator()
        let dst = oscillator.connect(ctx.createMediaStreamDestination())
        oscillator.start()
        ctx.resume()
        return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false })
    }
    let black = ({ width = 640, height = 480 } = {}) => {
        let canvas = Object.assign(document.createElement("canvas"), { width, height })
        let ctx = canvas.getContext('2d')
        ctx.fillStyle = "black"
        ctx.fillRect(0, 0, width, height)
        let stream = canvas.captureStream(1)
        return stream.getVideoTracks()[0]
    }

    let handleVideo = () => {
        setVideo(!video);
        // getUserMedia();
    }
    let handleAudio = () => {
        setAudio(!audio)
        // getUserMedia();
    }

    useEffect(() => {
        if (screen !== undefined) {
            getDislayMedia();
        }
    }, [screen])
    let handleScreen = () => {
        setScreen(!screen);
    }

    let handleEndCall = () => {
        leaveMeetingCleanup();
        navigate(sessionStorage.getItem("token") ? "/home" : "/");
    }

    let openChat = () => {
        setModal(true);
        setNewMessages(0);
    }
    let closeChat = () => {
        setModal(false);
    }
    let handleMessage = (e) => {
        setMessage(e.target.value);
    }

    const addMessage = (data, sender, socketIdSender) => {
        setMessages((prevMessages) => [
            ...prevMessages,
            { sender: sender, data: data }
        ]);
        if (socketIdSender !== socketIdRef.current) {
            setNewMessages((prevNewMessages) => prevNewMessages + 1);
        }
    };



    let sendMessage = () => {
        console.log(socketRef.current);
        socketRef.current.emit('chat-message', message, username)
        setMessage("");

        // this.setState({ message: "", sender: username })
    }

    
    let connect = () => {
        setAskForUsername(false);
        getMedia();
    }


    return (
        <div>

            {askForUsername === true ?

                <div className={styles.lobbyContainer}>
                    <div className={styles.lobbyCard}>
                        <div className={styles.lobbyContent}>
                            <span className={styles.lobbyEyebrow}>APNA VIDEO CALL · MEETING LOBBY</span>
                            <h1 className={styles.lobbyTitle}>Ready to join?</h1>
                            <p className={styles.lobbyDescription}>
                                Choose the name others will see, then preview your camera before joining.
                            </p>
                            <TextField
                                className={styles.lobbyNameInput}
                                id="meeting-lobby-username"
                                label="Your name"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                variant="outlined"
                                fullWidth
                            />
                            <Button
                                className={styles.lobbyJoinButton}
                                variant="contained"
                                onClick={connect}
                            >
                                Join meeting
                            </Button>
                            <p className={styles.lobbyHint}>You can manage your camera and microphone after joining.</p>
                        </div>
                        <div className={styles.lobbyPreview}>
                            <video
                                className={styles.lobbyPreviewVideo}
                                ref={localVideoref}
                                autoPlay
                                muted
                                playsInline
                            />
                            <span className={styles.lobbyPreviewLabel}>Camera preview</span>
                        </div>
                    </div>
                </div> :


                <div className={styles.meetVideoContainer}>

                    {showModal && (
                        <aside className={styles.chatRoom}>
                            <div className={styles.chatContainer}>
                                <header className={styles.chatHeading}>
                                    <h1>Meeting chat</h1>
                                    <p>Messages shared with everyone</p>
                                </header>

                                <div className={styles.chattingDisplay}>
                                    {messages.length > 0 ? messages.map((item, index) => (
                                        <div className={styles.chatMessage} key={`${item.sender}-${index}`}>
                                            <p className={styles.chatSender}>{item.sender}</p>
                                            <p className={styles.chatMessageText}>{item.data}</p>
                                        </div>
                                    )) : (
                                        <div className={styles.chatEmptyState}>
                                            <span className={styles.chatEmptyIcon}>•••</span>
                                            <p>No messages yet</p>
                                            <span>Start the conversation with your meeting.</span>
                                        </div>
                                    )}
                                </div>

                                <div className={styles.chattingArea}>
                                    <TextField
                                        className={styles.chatInput}
                                        value={message}
                                        onChange={(event) => setMessage(event.target.value)}
                                        id="meeting-chat-message"
                                        label="Message"
                                        variant="outlined"
                                        size="small"
                                        fullWidth
                                    />
                                    <Button className={styles.sendButton} onClick={sendMessage} variant="contained">
                                        Send
                                    </Button>
                                </div>
                            </div>
                        </aside>
                    )}

                    <div className={styles.buttonContainers}>
                        <IconButton className={styles.controlButton} onClick={handleVideo} aria-label={video ? "Turn camera off" : "Turn camera on"}>
                            {(video === true) ? <VideocamIcon /> : <VideocamOffIcon />}
                        </IconButton>
                        <IconButton className={`${styles.controlButton} ${styles.endCallButton}`} onClick={handleEndCall} aria-label="End call">
                            <CallEndIcon />
                        </IconButton>
                        <IconButton className={styles.controlButton} onClick={handleAudio} aria-label={audio ? "Mute microphone" : "Unmute microphone"}>
                            {audio === true ? <MicIcon /> : <MicOffIcon />}
                        </IconButton>

                        {screenAvailable === true ?
                            <IconButton className={styles.controlButton} onClick={handleScreen} aria-label={screen ? "Stop sharing screen" : "Share screen"}>
                                {screen === true ? <ScreenShareIcon /> : <StopScreenShareIcon />}
                            </IconButton> : <></>}

                        <Badge badgeContent={newMessages} max={999} color='orange'>
                            <IconButton className={styles.controlButton} onClick={() => setModal(!showModal)} aria-label={showModal ? "Close chat" : "Open chat"}>
                                <ChatIcon />
                            </IconButton>
                        </Badge>

                    </div>


                    <video className={styles.meetUserVideo} ref={localVideoref} autoPlay muted playsInline></video>

                    <div className={`${styles.conferenceView} ${showModal ? styles.conferenceViewWithChat : ''}`}>
                        {videos.length === 0 && (
                            <div className={styles.waitingRoom}>
                                <span className={styles.waitingIndicator} />
                                <h2>You’re in the meeting</h2>
                                <p>Waiting for others to join…</p>
                            </div>
                        )}
                        {videos.map((video) => (
                            <div className={styles.participantTile} key={video.socketId}>
                                <video

                                    data-socket={video.socketId}
                                    ref={ref => {
                                        if (ref && video.stream && ref.srcObject !== video.stream) {
                                            ref.srcObject = video.stream;
                                        }
                                    }}
                                    autoPlay
                                >
                                </video>
                            </div>

                        ))}

                    </div>

                </div>

            }

        </div>
    )
}
