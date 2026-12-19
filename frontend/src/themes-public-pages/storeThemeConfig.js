import { createTheme } from "@mui/material/styles";


export function createStoreTheme(storeTheme){
    return createTheme({
        palette:{
            primary: {
                main: storeTheme?.themePrimaryColor || "#ffffff"
            },
            secondary: {
                main: "#bfbfbf"
            }
        },
        typography: {
            fontFamily: storeTheme?.themeFontFamily || `'Public Sans', sans-serif`,
            htmlFontSize: 16,
            fontWeightLight: 300,
            fontWeightRegular: 400,
            fontWeightMedium: 500,
            fontWeightBold: 600,
            h1: {
                fontWeight: 600,
                fontSize: '2rem',
                lineHeight: 1.2
            },
            h2: {
                fontWeight: 600,
                fontSize: '1.75rem',
                lineHeight: 1.25
            },
            h3: {
                fontWeight: 600,
                fontSize: '1.375rem',
                lineHeight: 1.3
            },
            h4: {
                fontWeight: 600,
                fontSize: '1.125rem',
                lineHeight: 1.35
            },
            h5: {
                fontWeight: 600,
                fontSize: '1rem',
                lineHeight: 1.4
            },
            h6: {
                fontWeight: 500,
                fontSize: '0.875rem',
                lineHeight: 1.5
            },
            body1: {
                fontWeight: 400,
                fontSize: '1rem',
                lineHeight: 1.6
            },
            body2: {
                fontWeight: 400,
                fontSize: '0.875rem',
                lineHeight: 1.5
            },
            subtitle1: {
                fontSize: '0.95rem',
                fontWeight: 500,
                lineHeight: 1.5
            },
            subtitle2: {
                fontSize: '0.875rem',
                fontWeight: 500,
                lineHeight: 1.5
            },
            caption: {
                fontWeight: 400,
                fontSize: '0.75rem',
                lineHeight: 1.4
            },
            overline: {
                fontSize: '0.75rem',
                fontWeight: 500,
                lineHeight: 1.6,
                letterSpacing: '0.08em'
            },
            button: {
                textTransform: 'none',
                fontWeight: 500
            }
        }
    });
}