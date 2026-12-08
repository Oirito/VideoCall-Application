import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { AuthContext } from '../contexts/AuthContext';
import { Snackbar } from '@mui/material';

const authTheme = createTheme({
    palette: {
        primary: {
            main: '#FF9839',
        },
        secondary: {
            main: '#1e293b',
        },
    },
    shape: {
        borderRadius: 12,
    },
});

export default function Authentication() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [username, setUsername] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [name, setName] = React.useState("");
    const [error, setError] = React.useState("");
    const [message, setMessage] = React.useState("");
    const [showPassword, setShowPassword] = React.useState(false);
    const [loading, setLoading] = React.useState(false);

    const [formState, setFormState] = React.useState(
        searchParams.get("mode") === "register" ? 1 : 0
    );
    const [open, setOpen] = React.useState(false);

    const { handleRegister, handleLogin } = React.useContext(AuthContext);

    React.useEffect(() => {
        if (sessionStorage.getItem("token")) {
            navigate("/home", { replace: true });
        }
    }, [navigate]);

    React.useEffect(() => {
        if (searchParams.get("mode") === "register") {
            setFormState(1);
        }
    }, [searchParams]);

    const handleAuth = async (e) => {
        if (e) e.preventDefault();

        if (sessionStorage.getItem("token")) {
            navigate("/home", { replace: true });
            return;
        }

        if (formState === 1 && !name.trim()) {
            setError("Please enter your full name.");
            return;
        }
        if (!username.trim() || !password.trim()) {
            setError("Please enter both username and password.");
            return;
        }

        setLoading(true);
        setError("");
        try {
            if (formState === 0) {
                await handleLogin(username.trim(), password);
            } else {
                const result = await handleRegister(name.trim(), username.trim(), password);
                setName("");
                setUsername("");
                setPassword("");
                setMessage(result || "Account created! You can now sign in.");
                setOpen(true);
                setError("");
                setFormState(0);
            }
        } catch (err) {
            const errMsg = err?.response?.data?.message || "Something went wrong. Please try again.";
            setError(errMsg);
        } finally {
            setLoading(false);
        }
    };

    const switchMode = (mode) => {
        setFormState(mode);
        setError("");
    };

    return (
        <ThemeProvider theme={authTheme}>
            <Grid container component="main" sx={{ minHeight: '100vh' }}>
                <CssBaseline />
                <Grid
                    item
                    xs={false}
                    sm={5}
                    md={7}
                    sx={{
                        display: { xs: 'none', sm: 'flex' },
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        p: 6,
                        color: 'white',
                        background:
                            'radial-gradient(circle at 20% 20%, rgba(255, 152, 57, 0.22), transparent 45%), radial-gradient(circle at 80% 80%, rgba(59, 130, 246, 0.24), transparent 45%), linear-gradient(135deg, #040824 0%, #0b1444 100%)',
                    }}
                >
                    <Box
                        onClick={() => navigate("/")}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            cursor: 'pointer',
                            width: 'fit-content',
                        }}
                    >
                        <VideocamRoundedIcon sx={{ fontSize: 34, color: '#FF9839' }} />
                        <Typography variant="h5" fontWeight={700} letterSpacing={-0.5}>
                            Apna Video Call
                        </Typography>
                    </Box>

                    <Box sx={{ maxWidth: 520 }}>
                        <Typography
                            variant="h3"
                            fontWeight={800}
                            sx={{ mb: 2, lineHeight: 1.15 }}
                        >
                            Seamless video meetings,{' '}
                            <Box component="span" sx={{ color: '#FF9839' }}>
                                built for everyone.
                            </Box>
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{ color: 'rgba(255,255,255,0.75)', mb: 4, fontSize: '1.05rem' }}
                        >
                            Sign in to host instant rooms, revisit your meeting history, and collaborate with crystal-clear video and live chat.
                        </Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            {[
                                'Low-latency peer-to-peer HD video & audio',
                                'Real-time screen sharing & in-call chat',
                                'Instant meeting codes & saved call history',
                            ].map((feature) => (
                                <Box key={feature} sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                                    <CheckCircleRoundedIcon sx={{ color: '#FF9839', fontSize: 20 }} />
                                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.95rem' }}>
                                        {feature}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)' }}>
                        Fast • Secure • Ready in seconds
                    </Typography>
                </Grid>

                <Grid
                    item
                    xs={12}
                    sm={7}
                    md={5}
                    component={Paper}
                    elevation={0}
                    square
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        backgroundColor: '#f8fafc',
                        px: { xs: 3, sm: 6 },
                        py: 4,
                    }}
                >
                    <Box sx={{ maxWidth: 420, width: '100%', mx: 'auto' }}>
                        <Button
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/")}
                            sx={{
                                mb: 3,
                                color: '#475569',
                                textTransform: 'none',
                                fontWeight: 600,
                                pl: 0,
                            }}
                        >
                            Back to Home
                        </Button>

                        <Paper
                            elevation={0}
                            sx={{
                                p: { xs: 3, sm: 4 },
                                borderRadius: 4,
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 20px 45px -15px rgba(15, 23, 42, 0.12)',
                                backgroundColor: '#ffffff',
                            }}
                        >
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                                <Avatar
                                    sx={{
                                        mb: 1.5,
                                        width: 48,
                                        height: 48,
                                        bgcolor: 'rgba(255, 152, 57, 0.14)',
                                        color: '#e87a14',
                                    }}
                                >
                                    <LockOutlinedIcon />
                                </Avatar>
                                <Typography variant="h5" fontWeight={700} color="#0f172a">
                                    {formState === 0 ? 'Welcome back' : 'Create your account'}
                                </Typography>
                                <Typography variant="body2" color="#64748b" sx={{ mt: 0.5 }}>
                                    {formState === 0
                                        ? 'Enter your credentials to join your meetings'
                                        : 'Get started with your free video call account'}
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: 1,
                                    p: 0.6,
                                    bgcolor: '#f1f5f9',
                                    borderRadius: 3,
                                    mb: 2.5,
                                }}
                            >
                                <Button
                                    onClick={() => switchMode(0)}
                                    sx={{
                                        borderRadius: 2.5,
                                        py: 1,
                                        textTransform: 'none',
                                        fontWeight: 700,
                                        bgcolor: formState === 0 ? '#0f172a' : 'transparent',
                                        color: formState === 0 ? '#ffffff' : '#475569',
                                        '&:hover': {
                                            bgcolor: formState === 0 ? '#1e293b' : 'rgba(15,23,42,0.06)',
                                        },
                                    }}
                                >
                                    Sign In
                                </Button>
                                <Button
                                    onClick={() => switchMode(1)}
                                    sx={{
                                        borderRadius: 2.5,
                                        py: 1,
                                        textTransform: 'none',
                                        fontWeight: 700,
                                        bgcolor: formState === 1 ? '#0f172a' : 'transparent',
                                        color: formState === 1 ? '#ffffff' : '#475569',
                                        '&:hover': {
                                            bgcolor: formState === 1 ? '#1e293b' : 'rgba(15,23,42,0.06)',
                                        },
                                    }}
                                >
                                    Sign Up
                                </Button>
                            </Box>

                            <Box component="form" noValidate onSubmit={handleAuth}>
                                {formState === 1 && (
                                    <TextField
                                        margin="normal"
                                        required
                                        fullWidth
                                        id="full-name"
                                        label="Full Name"
                                        name="name"
                                        value={name}
                                        autoFocus
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                )}

                                <TextField
                                    margin="normal"
                                    required
                                    fullWidth
                                    id="auth-username"
                                    label="Username"
                                    name="username"
                                    value={username}
                                    autoFocus={formState === 0}
                                    onChange={(e) => setUsername(e.target.value)}
                                />

                                <TextField
                                    margin="normal"
                                    required
                                    fullWidth
                                    name="password"
                                    label="Password"
                                    value={password}
                                    type={showPassword ? 'text' : 'password'}
                                    onChange={(e) => setPassword(e.target.value)}
                                    id="auth-password"
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label="toggle password visibility"
                                                    onClick={() => setShowPassword((prev) => !prev)}
                                                    edge="end"
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />

                                {error && (
                                    <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                                        {error}
                                    </Alert>
                                )}

                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    disabled={loading}
                                    sx={{
                                        mt: 3,
                                        mb: 1,
                                        py: 1.4,
                                        fontSize: '1rem',
                                        fontWeight: 700,
                                        textTransform: 'none',
                                        color: '#ffffff',
                                        background: 'linear-gradient(135deg, #FF9839 0%, #e87a14 100%)',
                                        boxShadow: '0 10px 24px -8px rgba(232, 122, 20, 0.55)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #ffa44f 0%, #d96b08 100%)',
                                        },
                                    }}
                                >
                                    {loading ? 'Please wait...' : formState === 0 ? 'Sign In' : 'Create Account'}
                                </Button>
                            </Box>
                        </Paper>
                    </Box>
                </Grid>
            </Grid>

            <Snackbar
                open={open}
                autoHideDuration={4000}
                onClose={() => setOpen(false)}
                message={message}
            />
        </ThemeProvider>
    );
}
