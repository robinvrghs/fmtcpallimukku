
"use client";

import { Box, Container, Typography } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImages } from "@fortawesome/free-solid-svg-icons";

export default function GalleryHero() {
    return (
        <Box
            sx={{
                bgcolor: "primary.main",
                color: "primary.contrastText",
                py: { xs: 7, md: 10 },
                position: "relative",
                overflow: "hidden",
            }}
        >
            <Box
                sx={{
                    position: "absolute",
                    width: 300,
                    height: 300,
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.12)",
                    right: { xs: -150, md: "8%" },
                    top: -120,
                }}
            />

            <Container maxWidth="lg" sx={{ position: "relative" }}>
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 2,
                        color: "warning.main",
                    }}
                >
                    <FontAwesomeIcon icon={faImages} />
                    <Typography
                        variant="overline"
                        fontWeight={700}
                        letterSpacing={2}
                    >
                        CAMPUS LIFE & MEMORIES
                    </Typography>
                </Box>

                <Typography
                    variant="h2"
                    sx={{
                        fontSize: { xs: "2.5rem", md: "4rem" },
                        mb: 2,
                    }}
                >
                    Our Gallery
                </Typography>

                <Typography
                    sx={{
                        maxWidth: 620,
                        color: "rgba(255,255,255,0.78)",
                        fontSize: { xs: "0.95rem", md: "1.05rem" },
                        lineHeight: 1.9,
                    }}
                >
                    Explore the moments, achievements, celebrations and
                    experiences that make life at Fathima Memorial Training
                    College special.
                </Typography>

                <Box
                    sx={{
                        width: 65,
                        height: 4,
                        bgcolor: "warning.main",
                        mt: 4,
                        borderRadius: 2,
                    }}
                />
            </Container>
        </Box>
    );
}
