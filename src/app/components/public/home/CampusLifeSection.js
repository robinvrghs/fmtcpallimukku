
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
    Box,
    Button,
    Container,
    Grid,
    Stack,
    Typography,
    Skeleton,
} from "@mui/material";

import { ArrowForward } from "@mui/icons-material";
import { getPublicEvents } from "@/app/(public)/gallery/galleryApi";

const gridLayouts = [
    {
        size: { xs: 12, md: 7 },
        height: { xs: 260, md: 390 },
    },
    {
        size: { xs: 12, md: 5 },
        height: { xs: 260, md: 390 },
    },
    {
        size: { xs: 12, md: 4 },
        height: { xs: 260, md: 300 },
    },
    {
        size: { xs: 12, md: 4 },
        height: { xs: 260, md: 300 },
    },
    {
        size: { xs: 12, md: 4 },
        height: { xs: 260, md: 300 },
    },
];

export default function CampusLifeSection() {
    const [galleryItems, setGalleryItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const loadEvents = async () => {
            try {
                const events = await getPublicEvents();

                if (!active) return;

                const items = events
                    .filter((event) => event.coverImage)
                    .slice(0, 5)
                    .map((event, index) => ({
                        ...event,
                        category: event.category || "CAMPUS LIFE",
                        image: event.coverImage,
                        layout: gridLayouts[index],
                    }));

                setGalleryItems(items);
            } catch (error) {
                console.error("Unable to load homepage gallery:", error);
            } finally {
                if (active) setLoading(false);
            }
        };

        loadEvents();

        return () => {
            active = false;
        };
    }, []);

    if (!loading && galleryItems.length === 0) {
        return null;
    }

    return (
        <Box
            component="section"
            sx={{
                py: { xs: 7, md: 11 },
                bgcolor: "#FFFFFF",
            }}
        >
            <Container maxWidth="xl">
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    sx={{
                        justifyContent: "space-between",
                        alignItems: {
                            xs: "flex-start",
                            md: "flex-end",
                        },
                        mb: 5,
                    }}
                    spacing={3}
                >
                    <Box sx={{ maxWidth: 650 }}>
                        <Typography
                            sx={{
                                color: "#880D2E",
                                fontSize: 12,
                                fontWeight: 700,
                                letterSpacing: 2,
                                mb: 1.5,
                            }}
                        >
                            LIFE AT FMTC
                        </Typography>

                        <Typography
                            component="h2"
                            sx={{
                                color: "#0B2D53",
                                fontFamily:
                                    "var(--font-playfair), Georgia, serif",
                                fontSize: {
                                    xs: 32,
                                    sm: 38,
                                    md: 44,
                                },
                                fontWeight: 700,
                                lineHeight: 1.2,
                            }}
                        >
                            Moments that make
                            <Box
                                component="span"
                                sx={{ color: "#880D2E" }}
                            >
                                {" "}memories.
                            </Box>
                        </Typography>

                        <Typography
                            sx={{
                                mt: 2,
                                color: "#64748B",
                                fontSize: 14,
                                lineHeight: 1.8,
                            }}
                        >
                            Explore the experiences, activities and events
                            that bring our college community together.
                        </Typography>
                    </Box>

                    <Button
                        component={Link}
                        href="/gallery"
                        endIcon={<ArrowForward />}
                        sx={{
                            color: "#0B2D53",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                        }}
                    >
                        Explore Gallery
                    </Button>
                </Stack>

                <Grid container spacing={2}>
                    {loading
                        ? gridLayouts.map((layout, index) => (
                            <Grid
                                key={index}
                                size={layout.size}
                            >
                                <Skeleton
                                    variant="rounded"
                                    height={layout.height}
                                    sx={{ borderRadius: 2 }}
                                />
                            </Grid>
                        ))
                        : galleryItems.map((item) => (
                            <Grid
                                key={item.id}
                                size={item.layout.size}
                            >
                                <Box
                                    component={Link}
                                    href={`/gallery?event=${item.id}`}
                                    sx={{
                                        display: "block",
                                        position: "relative",
                                        height: item.layout.height,
                                        overflow: "hidden",
                                        borderRadius: 2,
                                        bgcolor: "#E9E5DC",
                                        textDecoration: "none",
                                        "&:hover img": {
                                            transform: "scale(1.06)",
                                        },
                                        "&:hover .gallery-overlay": {
                                            opacity: 1,
                                        },
                                    }}
                                >
                                    <Box
                                        component="img"
                                        src={item.image}
                                        alt={item.title}
                                        sx={{
                                            position: "absolute",
                                            inset: 0,
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                    />

                                    <Box
                                        className="gallery-overlay"
                                        sx={{
                                            position: "absolute",
                                            inset: 0,
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "flex-end",
                                            p: 3,
                                            background:
                                                "linear-gradient(0deg, rgba(7,31,58,0.85), transparent 75%)",
                                            opacity: {
                                                xs: 1,
                                                md: 0.9,
                                            },
                                            transition:
                                                "opacity 0.3s ease",
                                        }}
                                    >
                                        <Typography
                                            sx={{
                                                color: "#E5BD55",
                                                fontSize: 10,
                                                fontWeight: 700,
                                                letterSpacing: 1.5,
                                                mb: 0.7,
                                            }}
                                        >
                                            {item.category.toUpperCase()}
                                        </Typography>

                                        <Typography
                                            sx={{
                                                color: "#FFFFFF",
                                                fontFamily:
                                                    "var(--font-playfair), Georgia, serif",
                                                fontSize: 22,
                                                fontWeight: 700,
                                            }}
                                        >
                                            {item.title}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                        ))}
                </Grid>
            </Container>
        </Box>
    );
}
