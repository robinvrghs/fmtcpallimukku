
const API_URL = "https://fmtcpallimukku.ac.in/api/gallery";

async function request(endpoint, params = {}) {
    const url = new URL(`${API_URL}/${endpoint}`);

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            url.searchParams.set(key, value);
        }
    });

    const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
            Accept: "application/json",
        },
        cache: "no-store",
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Invalid response from gallery server.");
    }

    if (!response.ok || result.status === false) {
        throw new Error(
            result.message ||
            result.error ||
            "Unable to load gallery information."
        );
    }

    return result;
}

// Get published gallery events
export async function getPublicEvents() {
    const result = await request("events/event_list.php");

    if (!Array.isArray(result.data)) {
        throw new Error("Invalid events response from server.");
    }

    return result.data.map((event) => ({
        id: Number(event.id),
        title: event.title,
        description: event.description || "",
        category: event.category || "Uncategorized",
        academicYear: event.academic_year || "",
        organizer: event.organizer || "FMTC",
        date: event.event_date,
        coverImage: event.cover_image
            ? `/${String(event.cover_image).replace(/^\/+/, "")}`
            : "",
        isFeatured: Boolean(event.is_featured),
        photoCount: Number(event.photo_count) || 0,
        photos: [],
    }));
}

// Get all public photos for an event
export async function getPublicEventPhotos(eventId) {
    const limit = 100;

    const firstResult = await request("photos/public_photo_list.php", {
        event_id: eventId,
        page: 1,
        limit,
    });

    const firstData = firstResult.data;

    if (!firstData || !Array.isArray(firstData.photos)) {
        throw new Error("Invalid gallery photos response from server.");
    }

    const photos = [...firstData.photos];
    const totalPages = Number(firstData.pagination?.total_pages) || 1;

    // Fetch remaining pages if the event has more than 100 photos
    for (let page = 2; page <= totalPages; page++) {
        const result = await request("photos/public_photo_list.php", {
            event_id: eventId,
            page,
            limit,
        });

        if (Array.isArray(result.data?.photos)) {
            photos.push(...result.data.photos);
        }
    }

    return photos.map((photo) => ({
        id: Number(photo.id),
        title: photo.caption || photo.alt_text || "",
        image: `/${String(photo.image_path || "").replace(/^\/+/, "")}`,
        altText: photo.alt_text || photo.caption || "Gallery photo",
    }));
}
