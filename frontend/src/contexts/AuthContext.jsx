import axios from "axios";
import httpStatus from "http-status";
import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import server from "../environment";


export const AuthContext = createContext({});

const client = axios.create({
    baseURL: `${server}/api/v1/users`
})


export const AuthProvider = ({ children }) => {

    const authContext = useContext(AuthContext);


    const [userData, setUserData] = useState(authContext);


    const router = useNavigate();

    const handleRegister = async (name, username, password) => {
        try {
            let request = await client.post("/register", {
                name: name,
                username: username,
                password: password
            })


            if (request.status === httpStatus.CREATED) {
                return request.data.message;
            }
        } catch (err) {
            throw err;
        }
    }

    const handleLogin = async (username, password) => {
        try {
            let request = await client.post("/login", {
                username: username,
                password: password
            });

            console.log(username, password)
            console.log(request.data)

            if (request.status === httpStatus.OK) {
                sessionStorage.setItem("token", request.data.token);
                sessionStorage.setItem("username", username);
                router("/home")
            }
        } catch (err) {
            throw err;
        }
    }

    const getDeletedHistoryKeys = () => {
        try {
            const raw = sessionStorage.getItem("deletedHistoryKeys");
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    };

    const getMeetingKey = (item) => item?._id || `${item?.meetingCode}_${item?.date}`;

    const getHistoryOfUser = async () => {
        try {
            let request = await client.get("/get_all_activity", {
                params: {
                    token: sessionStorage.getItem("token")
                }
            });
            const deletedKeys = new Set(getDeletedHistoryKeys());
            const list = Array.isArray(request.data) ? request.data : [];
            return list.filter(item => !deletedKeys.has(getMeetingKey(item)));
        } catch
         (err) {
            throw err;
        }
    }

    const addToUserHistory = async (meetingCode) => {
        try {
            let request = await client.post("/add_to_activity", {
                token: sessionStorage.getItem("token"),
                meeting_code: meetingCode
            });
            return request
        } catch (e) {
            throw e;
        }
    }

    const deleteHistoryItem = async (meeting) => {
        const key = getMeetingKey(meeting);
        const deletedKeys = getDeletedHistoryKeys();
        if (key && !deletedKeys.includes(key)) {
            sessionStorage.setItem("deletedHistoryKeys", JSON.stringify([...deletedKeys, key]));
        }
        try {
            await client.delete("/delete_activity", {
                params: {
                    token: sessionStorage.getItem("token"),
                    meetingId: meeting?._id,
                    meeting_code: meeting?.meetingCode
                }
            });
        } catch (e) {
            // Remote backend may not expose delete_activity; local filtering already persists removal.
        }
    }

    const clearUserHistory = async (meetings = []) => {
        const existing = new Set(getDeletedHistoryKeys());
        meetings.forEach((m) => {
            const key = getMeetingKey(m);
            if (key) existing.add(key);
        });
        sessionStorage.setItem("deletedHistoryKeys", JSON.stringify([...existing]));
        try {
            await client.delete("/clear_activity", {
                params: {
                    token: sessionStorage.getItem("token")
                }
            });
        } catch (e) {
            // Remote backend may not expose clear_activity; local filtering already persists removal.
        }
    }


    const data = {
        userData, setUserData, addToUserHistory, getHistoryOfUser, deleteHistoryItem, clearUserHistory, handleRegister, handleLogin
    }

    return (
        <AuthContext.Provider value={data}>
            {children}
        </AuthContext.Provider>
    )

}
