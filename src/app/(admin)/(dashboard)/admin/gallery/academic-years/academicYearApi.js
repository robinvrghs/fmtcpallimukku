
const API_URL = "https://fmtcpallimukku.ac.in/api/gallery/academic-years";

async function sendRequest(endpoint, {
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
        credentials: "include",
        headers,
        cache: "no-store",
    };

    if (data) {
        const formData = new FormData();

        Object.entries(data).forEach(([key, value]) => {
            formData.append(key, value ?? "");
        });

        options.body = formData;
    }

    const response = await fetch(`${API_URL}/${endpoint}`, options);

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || result.status !== true) {
        throw new Error(
            result.message || "The request could not be completed."
        );
    }

    return result;
}

export async function getAcademicYears() {
    return sendRequest("year_admin_list.php");
}

export async function addAcademicYear(data, csrfToken) {
    return sendRequest("year_add.php", {
        method: "POST",
        data,
        csrfToken,
    });
}

export async function updateAcademicYear(data, csrfToken) {
    return sendRequest("year_update.php", {
        method: "POST",
        data,
        csrfToken,
    });
}

export async function deleteAcademicYear(id, csrfToken) {
    return sendRequest("year_delete.php", {
        method: "POST",
        data: { id },
        csrfToken,
    });
}

export async function updateAcademicYearStatus(id, isActive, csrfToken) {
    return sendRequest("year_status.php", {
        method: "POST",
        data: {
            id,
            is_active: isActive ? 1 : 0,
        },
        csrfToken,
    });
}

export async function setCurrentAcademicYear(id, csrfToken) {
    return sendRequest("year_current.php", {
        method: "POST",
        data: { id },
        csrfToken,
    });
}
