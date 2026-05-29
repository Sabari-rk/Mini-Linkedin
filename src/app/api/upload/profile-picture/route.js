const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function POST(request) {
  try {
    const authHeader = request.headers.get("Authorization");

    // Parse the incoming FormData
    const incomingFormData = await request.formData();
    const file = incomingFormData.get("file") || incomingFormData.get("image") || incomingFormData.get("profilePicture");

    if (!file) {
      return Response.json(
        { message: "No file provided in the request" },
        { status: 400 }
      );
    }

    // Rebuild FormData with the file as a proper Blob
    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: file.type });

    const outgoingFormData = new FormData();
    outgoingFormData.append("profilePicture", blob, file.name || "profile-picture");

    // Copy any other non-file fields (e.g., firebaseUid)
    for (const [key, value] of incomingFormData.entries()) {
      if (key !== "file" && key !== "image" && key !== "profilePicture" && typeof value === "string") {
        outgoingFormDatao .append(key, value);
      }
    }

    // Forward to the backend
    const backendResponse = await fetch(
      `${API_BASE_URL}/upload/profile-picture`,
      {
        method: "POST",
        headers: {
          ...(authHeader && { Authorization: authHeader }),
        },
        body: outgoingFormData,
      }
    );

    const contentType = backendResponse.headers.get("content-type");

    if (!backendResponse.ok) {
      let errorMessage = "Upload failed";

      if (contentType && contentType.includes("application/json")) {
        try {
          const errorData = await backendResponse.json();
          errorMessage = errorData.message || errorMessage;
        } catch (parseError) {
          console.error("Error parsing backend error response:", parseError);
        }
      } else {
        const htmlError = await backendResponse.text();
        console.error("Backend returned non-JSON response:", htmlError.slice(0, 500));
        errorMessage = `Backend server error (${backendResponse.status})`;
      }

      return Response.json(
        { message: errorMessage },
        { status: backendResponse.status }
      );
    }

    if (contentType && contentType.includes("application/json")) {
      const data = await backendResponse.json();
      return Response.json(data);
    } else {
      throw new Error("Backend did not return JSON response");
    }
  } catch (error) {
    console.error("Upload error:", error);

    if (error.code === "ECONNREFUSED" || error.cause?.code === "ECONNREFUSED") {
      return Response.json(
        { message: "Backend server is not running. Please start the server." },
        { status: 503 }
      );
    }

    return Response.json(
      { message: "Internal server error: " + error.message },
      { status: 500 }
    );
  }
}
