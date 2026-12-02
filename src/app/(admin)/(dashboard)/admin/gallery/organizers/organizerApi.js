
const API_URL = "https://fmtcpallimukku.ac.in/api/gallery/organizers";

async function request(endpoint, {
    method = "GET",
    data = null,
    csrfToken = null,
} = {}) {
    const headers = {
        Accept: "application/json",
    };

    if (csrfToken) {
        headers["X-CSRF-Token"] = csrfToken;
    }

    const options = {
        method,
        headers,
        credentials: "include",
        cache: "no-store",
    };

    if (data) {
        const formData = new FormData();

        Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        });

        options.body = formData;
    }

    const response = await fetch(`${API_URL}/${endpoint}`, options);

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Invalid response from server.");
    }

    if (!response.ok || result.status === false) {
        throw new Error(
            result.message || "Something went wrong. Please try again."
        );
    }

    return result;
}

export const getOrganizers = () =>
    request("organizer_admin_list.php");

export const addOrganizer = (data, csrfToken) =>
    request("organizer_add.php", {
        method: "POST",
        data,
        csrfToken,
    });

export const updateOrganizer = (data, csrfToken) =>
    request("organizer_update.php", {
        method: "POST",
        data,
        csrfToken,
    });

export const deleteOrganizer = (id, csrfToken) =>
    request("organizer_delete.php", {
        method: "POST",
        data: { id },
        csrfToken,
    });

export const updateOrganizerStatus = (id, is_active, csrfToken) =>
    request("organizer_status.php", {
        method: "POST",
        data: { id, is_active: is_active ? 1 : 0 },
        csrfToken,
    });
