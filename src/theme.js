import { createTheme } from "@mui/material/styles";

const ink = "#181816";
const line = "#e3e1d8";

const theme = createTheme({
  cssVariables: false,
  palette: {
    mode: "light",
    primary: { main: ink, contrastText: "#fffefb" },
    secondary: { main: "#2d4a3e" },
    error: { main: "#b3261e" },
    background: { default: "#f7f6f2", paper: "#fffefb" },
    text: { primary: ink, secondary: "#6b6a62" },
    divider: line,
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"Instrument Sans Variable", system-ui, sans-serif',
    fontSize: 14,
    button: { textTransform: "none", fontWeight: 500, letterSpacing: 0 },
    h1: { fontFamily: '"Newsreader Variable", Georgia, serif', fontWeight: 500 },
    h2: { fontFamily: '"Newsreader Variable", Georgia, serif', fontWeight: 500 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: { borderRadius: 6, padding: "7px 16px" },
        outlined: { borderColor: "#cfccc0", "&:hover": { borderColor: ink, background: "transparent" } },
        text: { "&:hover": { background: "#ecebe4" } },
      },
    },
    MuiIconButton: { defaultProps: { disableRipple: true } },
    MuiTextField: { defaultProps: { variant: "outlined", size: "small", fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: "#fffefb",
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "#d8d5c9" },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#9c9a8e" },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ink, borderWidth: 1 },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { "&.Mui-focused": { color: ink } } } },
    MuiDialog: {
      styleOverrides: { paper: { boxShadow: "none", border: `1px solid ${line}`, borderRadius: 10 } },
    },
    MuiMenu: {
      styleOverrides: { paper: { boxShadow: "0 8px 24px rgba(24,24,22,.08)", border: `1px solid ${line}` } },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 6 } } },
    MuiSkeleton: { defaultProps: { animation: "wave" } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 6, boxShadow: "none" } } },
  },
});

export default theme;
