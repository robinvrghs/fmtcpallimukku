
"use client";

import { Box, Button, Container, MenuItem, Select, Typography } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter } from "@fortawesome/free-solid-svg-icons";

export default function GalleryFilters({
    categories,
    years,
    selectedCategory,
    selectedYear,
    onCategoryChange,
    onYearChange,
    totalCount,
}) {
    return (
        <Container maxWidth="lg">
            <Box
                sx={{
                    py: 4,
                    display: "flex",
                    alignItems: { xs: "stretch", md: "center" },
                    justifyContent: "space-between",
                    gap: 3,
                    flexDirection: { xs: "column", md: "row" },
                    borderBottom: "1px solid",
                    borderColor: "divider",
                }}
            >
                <Box sx={{ flex: 1 }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <FontAwesomeIcon icon={faFilter} />
                        <Typography fontWeight={700}>
                            Explore memories
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: "flex",
                            gap: 1,
                            flexWrap: "wrap",
                        }}
                    >
                        <Button
                            size="small"
                            variant={selectedCategory === "All" ? "contained" : "outlined"}
                            color={selectedCategory === "All" ? "secondary" : "inherit"}
                            onClick={() => onCategoryChange("All")}
                        >
                            All
                        </Button>

                        {categories.map((category) => (
                            <Button
                                key={category}
                                size="small"
                                variant={selectedCategory === category ? "contained" : "outlined"}
                                color={selectedCategory === category ? "secondary" : "inherit"}
                                onClick={() => onCategoryChange(category)}
                            >
                                {category}
                            </Button>
                        ))}
                    </Box>
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                    }}
                >
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ whiteSpace: "nowrap" }}
                    >
                        Academic year
                    </Typography>

                    <Select
                        size="small"
                        value={selectedYear}
                        onChange={(event) => onYearChange(event.target.value)}
                        sx={{ minWidth: 150, bgcolor: "background.paper" }}
                    >
                        <MenuItem value="All">All years</MenuItem>

                        {years.map((year) => (
                            <MenuItem key={year} value={year}>
                                {year}
                            </MenuItem>
                        ))}
                    </Select>
                </Box>
            </Box>

            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ pt: 2 }}
            >
                Showing {totalCount} {totalCount === 1 ? "event" : "events"}
            </Typography>
        </Container>
    );
}
