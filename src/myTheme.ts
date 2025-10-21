import { defaultTheme } from 'react-admin';
import { createTheme } from '@mui/material/styles';

export const myTheme = createTheme({
    ...defaultTheme,
    palette: {
        mode: 'light',
        primary: {
            main: '#1976d2',
            light: '#42a5f5',
            dark: '#1565c0',
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#ff9800',
            light: '#ffb74d',
            dark: '#f57c00',
            contrastText: '#000000',
        },
        background: {
            default: '#f5f5f5',
            paper: '#ffffff',
        }
    },
    components: {
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#027BCE',
                    color: 'white',
                }
            }
        },
        RaDatagrid: {
            styleOverrides: {
                root: {
                    '& .RaDatagrid-headerCell': {
                        backgroundColor: '#f5f5f5',
                        fontWeight: 600,
                    },
                    '& .RaDatagrid-row': {
                        '&:nth-of-type(odd)': {
                            backgroundColor: '#ffffff',
                        },
                        '&:nth-of-type(even)': {
                            backgroundColor: '#fafafa',
                        },
                    }
                }
            }
        },
        RaDataTable: {
            styleOverrides: {
                root: {
                    '& .RaDataTable-headerCell': {
                        backgroundColor: '#027BCE',
                        color: 'white',
                    },
                    '& .RaDataTable-row': {
                        '&:nth-of-type(odd)': {
                            backgroundColor: '#e1f1faff',
                        },
                        '&:nth-of-type(even)': {
                            backgroundColor: '#fafafa',
                        },
                    }
                }
            }
        },
        MuiTextField: {
            defaultProps: {
                variant: 'filled'
            },
        },
        MuiFormControl: {
            defaultProps: {
                variant: 'filled'
            },
        },
    },
});