"use client"
import {
    Box, Divider, Grid, Paper, Typography
} from "@mui/material";

import Sidebar from "./components/Sidebar";


export default function PagesLayout({ children }) {


    return (
        <Paper
            sx={{
                borderRadius: 2,
                boxShadow: '4px 14px 28px rgba(0, 0, 0, 0.1)',
                p: 5, m: 3
            }}
        >

            <Typography variant="h6">
                Page Editor
            </Typography>

            <Divider sx={{ mb: 5 }} />

            <Box>
                <Grid container spacing={5}>
                    <Grid size={{ xs: 12, md: 3 }}>

                        <Sidebar />

                    </Grid>
                    <Grid size={{ xs: 12, md: 9 }}>
                        {children}
                    </Grid>
                </Grid>
            </Box>



        </Paper>


    );
}
