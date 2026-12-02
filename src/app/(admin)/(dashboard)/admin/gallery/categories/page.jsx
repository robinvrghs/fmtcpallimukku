
"use client";

import { useAuth } from "@/context/AuthContext";
import CategoriesManager from "./CategoriesManager";
import { Paper } from "@mui/material";

export default function CategoriesPage() {
    const { csrfToken } = useAuth();

    return (
        <Paper
            sx={{
                borderRadius: 2,
                boxShadow: '4px 14px 28px rgba(0, 0, 0, 0.1)',
                p: 5, m: 3,
            }}
            data-aos="fade-up"
        >
            <CategoriesManager csrfToken={csrfToken} />
        </Paper>
    );
}
