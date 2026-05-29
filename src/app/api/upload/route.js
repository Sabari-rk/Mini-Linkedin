const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function POST(request) {
  try {
    const authHeader = request.headers.get("Authorization");
    console.log("Frontend upload API route hit");

    // Parse the incoming FormData
    const incomingFormData = await request.formData();
    const file = incomingFormData.get("file") || incomingFormData.get("image");

    if (!file) {
      return Response.json(
        { message: "No file provided in the request" },
        { status: 400 }
      );
    }

    // Rebuild FormData with the file as a proper Blob for the backend
    // This ensures the multipart boundary is correctly set
    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: file.type });

    const outgoingFormData = new FormData();
    outgoingFormData.append("file", blob, file.name || "upload");

    // Copy any other non-file fields
    for (const [key, value] of incomingFormData.entries()) {
      if (key !== "file" && key !== "image" && typeof value === "string") {
        outgoingFormData.append(key, value);
      }
    }

    console.log("Forwarding file to backend:", file.name, file.type, file.size);

    // Forward to the backend
    const backendResponse = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      headers: {
        ...(authHeader && { Authorization: authHeader }),
        // Do NOT set Content-Type — fetch will auto-set the multipart boundary
      },
      body: outgoingFormData,
    });

    const contentType = backendResponse.headers.get("content-type");
    console.log("Backend response status:", backendResponse.status);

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
        {
          message:
            "Backend server is not running. Please start the backend server.",
        },
        { status: 503 }
      );
    }

    return Response.json(
      {
        message: error.message || "An error occurred during upload",
      },
      { status: 500 }
    );
  }
}
