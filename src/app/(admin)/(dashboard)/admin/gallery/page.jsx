"use client"
import Link from "next/link";

import {
    Box,
    Card,
    CardActionArea,
    Container,
    Stack,
    Typography,
    Chip,
    Paper,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faCalendarDays,
    faTags,
    faUsers,
    faImages,
    faPlus,
    faArrowRight,
    faLayerGroup,
} from "@fortawesome/free-solid-svg-icons";

const managementItems = [
    {
        title: "Academic Years",
        description: "Manage academic years and select the current academic year.",
        href: "/admin/gallery/academic-years",
        icon: faCalendarDays,
        color: "#2563eb",
        background: "#eff6ff",
    },
    {
        title: "Categories",
        description: "Organize gallery events into meaningful categories.",
        href: "/admin/gallery/categories",
        icon: faTags,
        color: "#7c3aed",
        background: "#f5f3ff",
    },
    {
        title: "Organizers",
        description: "Manage departments, clubs, associations and committees.",
        href: "/admin/gallery/organizers",
        icon: faUsers,
        color: "#0891b2",
        background: "#ecfeff",
    },
    {
        title: "Events & Photos",
        description: "Create events, upload photographs and manage gallery albums.",
        href: "/admin/gallery/events",
        icon: faImages,
        color: "#059669",
        background: "#ecfdf5",
    },
];

export default function GalleryDashboard() {
    return (
        <Paper
            sx={{
                borderRadius: 2,
                boxShadow: '4px 14px 28px rgba(0, 0, 0, 0.1)',
                p: 5, m: 3,
            }}
            data-aos="fade-up"
        >

            {/* Header */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                    alignItems: { xs: "flex-start", sm: "center" },
                    justifyContent: "space-between",
                    mb: 4
                }}
            >
                <Box>
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center" }}
                    >
                        <FontAwesomeIcon
                            icon={faImages}
                            style={{ fontSize: 22 }}
                        />

                        <Typography variant="h5" fontWeight={700}>
                            Gallery Management
                        </Typography>
                    </Stack>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 1 }}
                    >
                        Manage academic years, categories, organizers,
                        events and photographs.
                    </Typography>
                </Box>

                <Chip
                    label="Gallery CMS"
                    color="primary"
                    variant="outlined"
                    icon={<FontAwesomeIcon icon={faLayerGroup} />}
                />
            </Stack>

            {/* Management Cards */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, 1fr)",
                    },
                    gap: 2.5,
                }}
            >
                {managementItems.map((item) => (
                    <Card
                        key={item.title}
                        variant="outlined"
                        sx={{
                            borderRadius: 3,
                            transition: "all 0.2s ease",
                            "&:hover": {
                                borderColor: item.color,
                                transform: "translateY(-3px)",
                                boxShadow: 3,
                            },
                        }}
                    >
                        <CardActionArea
                            component={Link}
                            href={item.href}
                            sx={{ p: 3, height: "100%" }}
                        >
                            <Stack
                                direction="row"
                                spacing={2}
                                sx={{ alignItems: "flex-start" }}
                            >
                                <Box
                                    sx={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: 2,
                                        backgroundColor: item.background,
                                        color: item.color,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                    }}
                                >
                                    <FontAwesomeIcon
                                        icon={item.icon}
                                        style={{ fontSize: 22 }}
                                    />
                                </Box>

                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography
                                        variant="h6"
                                        fontWeight={700}
                                    >
                                        {item.title}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{
                                            mt: 0.75,
                                            lineHeight: 1.7,
                                        }}
                                    >
                                        {item.description}
                                    </Typography>

                                    <Stack
                                        direction="row"
                                        spacing={1}
                                        sx={{
                                            mt: 2,
                                            color: item.color,
                                            alignItems: "center"
                                        }}
                                    >
                                        <Typography
                                            variant="body2"
                                            fontWeight={600}
                                        >
                                            Manage
                                        </Typography>

                                        <FontAwesomeIcon
                                            icon={faArrowRight}
                                            style={{ fontSize: 12 }}
                                        />
                                    </Stack>
                                </Box>
                            </Stack>
                        </CardActionArea>
                    </Card>
                ))}
            </Box>

            {/* Quick Action */}
            <Card
                variant="outlined"
                sx={{
                    mt: 4,
                    borderRadius: 3,
                    backgroundColor: "background.default",
                }}
            >
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{
                        p: 3,
                        alignItems: { xs: "flex-start", sm: "center" },
                        justifyContent: "space-between"
                    }}
                >
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            Create a new gallery event
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.5 }}
                        >
                            Start a new album and upload event photographs.
                        </Typography>
                    </Box>

                    <Box
                        component={Link}
                        href="/admin/gallery/events/add"
                        sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 1,
                            px: 2.5,
                            py: 1.25,
                            borderRadius: 2,
                            backgroundColor: "primary.main",
                            color: "#fff",
                            textDecoration: "none",
                            fontWeight: 600,
                            fontSize: 14,
                            "&:hover": {
                                backgroundColor: "primary.dark",
                            },
                        }}
                    >
                        <FontAwesomeIcon icon={faPlus} />
                        Create Event
                    </Box>
                </Stack>
            </Card>

        </Paper>
    );
}
